// Flashing backends: esptool.js for ESP32, adafruit-nrfutil style serial DFU for nRF52
import { Dfu } from '../lib/dfu.js';
import { ESPLoader, Transport, HardReset } from '../lib/esp32.js';
import { configName } from './site.js';
import { assetUrl, findFreshFeedUrl, firmwareHashFromConfig, withFirmwareHash } from './firmware-url.js';
import { bytesToBinaryString, delay } from './util.js?v=20261219a';
import { flashMd5 } from './flash-md5.js';
import { pendingMigrations } from './migration-store.js';
import { APP_ADDRESS, prepareEsp32Flash } from './repartition.js?v=20261219e';

async function fetchCurrentFirmwareHash() {
  try {
    const res = await fetch(`/${configName}.json?t=${Date.now()}`, { cache: 'no-store' });
    if(!res.ok) return null;
    return firmwareHashFromConfig(await res.text());
  }
  catch(e) {
    return null;
  }
}

// A tab left open across a rebuild holds a feed URL whose binary was already pruned.
async function refetchFeedUrl(releasesUrl, staleUrl) {
  try {
    if(!releasesUrl) return null;
    const res = await fetch(`${releasesUrl}?t=${Date.now()}`, { cache: 'no-store' });
    if(!res.ok) return null;
    return findFreshFeedUrl(await res.json(), staleUrl);
  }
  catch(e) {
    return null;
  }
}

// `name` is a feed URL, a root-relative upload, or a filename under staticPath.
// Absolute paths are local uploads and are not rewritten after a 404.
export async function downloadFirmware(name, config) {
  const toUrl = (asset) => assetUrl(config.staticPath, asset);
  console.log(`downloading: ${toUrl(name)}`);
  let res = await fetch(toUrl(name), { cache: 'no-store' });
  if(res.status === 404 && !String(name).startsWith('/')) {
    const fresh = /^https?:\/\//i.test(name)
      ? ((await refetchFeedUrl(config.releasesUrl, name)) ?? name)
      : withFirmwareHash(name, await fetchCurrentFirmwareHash());
    if(fresh !== name) {
      console.log(`firmware 404; retrying with current build: ${toUrl(fresh)}`);
      res = await fetch(toUrl(fresh), { cache: 'no-store' });
    }
  }
  if(!res.ok) {
    throw new Error(`Could not download the firmware file from the server, reported: HTTP ${res.status}.\nPlease try again.`);
  }

  return await res.blob();
}

export const isMergedImage = (filename) => /-merged\.bin$/i.test(filename);

export function esp32Address(file) {
  return file.type === 'flash-wipe' || isMergedImage(file.title ?? file.file?.name ?? '') ? 0 : APP_ADDRESS;
}

// Picks the file to flash from a version's files (custom uploads carry the File object itself)
export function pickFlashFile(files, { esp32, wipe, checkLayout }) {
  const flashFiles = files.filter(f => f.type.startsWith('flash'));
  if(esp32) {
    // Only the merged artifact carries the target layout. If it matches,
    // prepareEsp32Flash uses just its app for a normal update.
    const preferred = flashFiles.find(f => f.type === (wipe || checkLayout ? 'flash-wipe' : 'flash-update'));
    if(preferred) return preferred;
  }

  return flashFiles[0];
}

async function pulseRts(transport) {
  await transport.setRTS(true);
  await delay(100);
  await transport.setRTS(false);
}

// Devices may pin a chip and an inclusive revision range (major * 100 + minor):
// images stamped for one silicon family won't boot on another.
async function checkChip(loader, chip) {
  const name = loader.chip.CHIP_NAME;
  if(chip.name && name !== chip.name) {
    throw new Error(`This firmware is for ${chip.name}, but the connected chip is ${name}. Nothing was written.`);
  }
  if(chip.minRevision == null && chip.maxRevision == null) return;
  const major = await loader.chip.getMajorChipVersion(loader);
  const minor = await loader.chip.getMinorChipVersion(loader);
  const revision = major * 100 + minor;
  if(revision < (chip.minRevision ?? 0) || revision > (chip.maxRevision ?? Infinity)) {
    throw new Error(`The connected ${name} is revision v${major}.${minor}, which this firmware doesn't support. Pick the entry for your chip revision. Nothing was written.`);
  }
}

export async function writeEsp32(loader, image, options) {
  const migrations = options.migrations ?? pendingMigrations;
  const mac = (await loader.chip.readMac(loader))?.toLowerCase();
  if(!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(mac) || mac === '00:00:00:00:00:00' || mac === 'ff:ff:ff:ff:ff:ff') {
    throw new Error('Could not identify the device. Nothing was written.');
  }
  const pending = await migrations.get(mac);
  if(!pending && options.chip) await checkChip(loader, options.chip);
  let retried = false;
  async function retrySlow(error) {
    if(retried || !options.reconnect) throw error;
    retried = true;
    options.onRetry?.('Retrying at a slower speed');
    try {
      const next = await options.reconnect();
      if((await next.chip.readMac(next)).toLowerCase() !== mac ||
         next.chip.IMAGE_CHIP_ID !== loader.chip.IMAGE_CHIP_ID) {
        throw new Error('The connected device changed.');
      }
      loader = next;
      return loader;
    }
    catch(e) {
      throw new Error(`${error.message} Reconnection failed: ${e.message}`, { cause: error });
    }
  }
  const plan = await prepareEsp32Flash(loader, image, { ...options, mac, pending, retrySlow });
  if(!plan) return false;
  if(plan.migration) await migrations.set(mac, plan.migration);
  const fileArray = plan.fileArray.map(({ address, data }) => ({ address, data: bytesToBinaryString(data) }));
  const write = () => loader.writeFlash({
    compress: true,
    eraseAll: plan.eraseAll,
    flashSize: 'keep',
    flashMode: 'keep',
    flashFreq: 'keep',
    fileArray,
    calculateMD5Hash: flashMd5,
    // Reserve completion for the final checksum and reset.
    reportProgress: (i, written, total) => options.onProgress(99 * (i + written / total) / fileArray.length),
  });
  try {
    await write();
  }
  catch(e) {
    if(loader.baudrate !== 921600) throw e;
    await retrySlow(e);
    await write();
  }
  if(pending || plan.migration) await migrations.delete(mac);
  options.onVerified?.(mac);
  return true;
}

// The bundled transport can strand a lock when either stream fails.
class FlashTransport extends Transport {
  async write(bytes) {
    const writer = this.device.writable.getWriter();
    try {
      await writer.write(this.slipWriter(bytes));
    }
    finally {
      writer.releaseLock();
    }
  }

  async disconnect() {
    if(!this.device.readable && !this.device.writable && !this.reader) return;
    try {
      await this.reader?.cancel();
    }
    finally {
      this.reader?.releaseLock();
      this.reader = undefined;
      await this.device.close();
    }
  }
}

export async function flashEsp32(port, data, options) {
  const { terminal, onProgress, onLoader } = options;
  let loader;

  async function connect() {
    const transport = new FlashTransport(port);
    loader = new ESPLoader({
      transport,
      terminal,
      baudrate: 115200,
      romBaudrate: 115200,
      serialOptions: { bufferSize: 1024 * 1024 },
      enableTracing: false,
    });
    loader.hr = new HardReset(transport);
    onLoader?.(loader);
    await loader.main();
    await loader.flashId();
    return loader;
  }

  async function reconnect() {
    await loader.transport.disconnect();
    return connect();
  }

  let written;
  let failure;
  let initialized = false;
  try {
    await connect();
    initialized = true;
    const image = new Uint8Array(await data.arrayBuffer());
    written = await writeEsp32(loader, image, { ...options, reconnect });
    if(written) await delay(100);
    await loader.after('hard_reset');
    await delay(100);
    await pulseRts(loader.transport);
  }
  catch(e) {
    failure = initialized ? e : new Error(`Failed to initialize. Did you place the device into firmware download mode? Detail: ${e}`);
  }
  finally {
    try {
      await loader?.transport.disconnect();
    }
    catch(e) {
      failure ??= e;
    }
    onLoader?.(null);
  }
  if(failure) throw new Error(`ESP32 flashing failed: ${failure}`, { cause: failure });
  if(written) onProgress(100);
  return written;
}

export async function flashNrf52(dfu, data, onProgress) {
  try {
    await dfu.dfuUpdate(data, onProgress);
  }
  catch(e) {
    console.error(e);
    throw new Error(`nRF flashing failed: ${e}. Please reset the device and try again.`);
  }
}

// Resets / closes whatever a previous flashing attempt left open
export async function releaseFlasher(instance) {
  try {
    if(instance instanceof ESPLoader) {
      await instance.hr.reset();
      await instance.transport.disconnect();
    }
    else if(instance instanceof Dfu) {
      await instance.port.close();
    }
  }
  catch(e) {
    console.error(e);
  }
}

export { Dfu };
