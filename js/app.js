import { reactive, ref, shallowRef, nextTick, watch, computed, onMounted } from '/lib/vue.min.js';
import { SerialConsole } from '/lib/console.js';
import { commandReference } from './commands.js';
import { firmwareClasses, hasVersions, roleValue, renderNotice, formatChangeLog, firmwareUrl } from './catalog.js';
import { Dfu, downloadFirmware, esp32Address, flashEsp32, flashNrf52, isMergedImage, pickFlashFile, releaseFlasher } from './flash.js?v=20261219c';
import { CONSOLE_PATH, buildPath, parsePath, isSamePage } from './router.js';
import { serialAPI, serialSupported } from './serial.js';
import { isIframe, logoFile } from './site.js';
import { hasMergedLayout } from './repartition.js?v=20261219c';

const WEB_SERIAL_UNSUPPORTED = "This browser can't flash. Use Chrome or Edge on a computer, or Chrome on Android.";

export function createSetup(config) {
  return function setup() {
    const consoleEditBox = ref();
    const consoleWindow = ref();
    const deviceFilterText = ref('');
    const deviceFilter = ref();
    // The filter sits at the top of the flasher column on desktop. Skip phones:
    // focusing there opens the keyboard over the instructions.
    onMounted(() => {
      // Focusing in onMounted does not stick; the v-else input is patched again on the next flush.
      nextTick(() => {
        if(window.matchMedia('(min-width: 1024px)').matches) {
          deviceFilter.value?.focus({ preventScroll: true });
        }
      });
    });
    // device tooltips embed large SVG pictures, so only the hovered one is rendered
    const hoveredDevice = shallowRef(null);
    const displayWelcomeBanner = ref(isIframe && !localStorage.getItem('welcomeBannerDismissed'));

    const snackbar = reactive({ text: '', class: '', icon: '' });

    const selected = reactive({
      device: null,
      firmware: null,
      version: null,
      firmwareClass: null,
      wipe: false,
      stock: false,
    });

    const flashing = reactive({
      supported: serialSupported,
      instance: null,
      active: false,
      percent: 0,
      log: '',
      error: '',
      phase: '',
      backupUrl: '',
      dfuComplete: false,
    });

    // nRF52 "Erase Flash": flashes a formatter firmware that wipes the external flash
    const eraser = reactive({ active: false, percent: 0 });

    const serialCon = reactive({
      instance: null,
      opened: false,
      content: '',
      edit: '',
    });

    window.app = { selected, flashing, serialCon };

    const log = {
      clean() { flashing.log = '' },
      write(data) { flashing.log += data },
      writeLine(data) { flashing.log += data + '\n' },
    };

    // --- catalog views ---

    const fwValue = (firmware, key) => roleValue(config, firmware, key);
    const currentVersion = computed(() => selected.firmware?.version[selected.version] ?? null);
    const notice = computed(() => selected.firmware ? renderNotice(config, selected.device, selected.firmware) : '');

    const devices = computed(() => {
      const filter = deviceFilterText.value.toLowerCase();
      const sortDevices = (list) => list.toSorted((a, b) =>
        `${a.maker ?? ''}${a.name}`.localeCompare(`${b.maker ?? ''}${b.name}`)
      );
      const groups = {};
      for(const cls of Object.keys(firmwareClasses)) {
        const list = sortDevices(config.device.filter(d => d.class === cls && d.name.toLowerCase().includes(filter)));
        if(list.length > 0) groups[cls] = list;
      }
      return groups;
    });

    const deviceFirmwareByClass = computed(() => {
      if(!selected.device) return {};
      const groups = {};
      for(const fw of selected.device.firmware) {
        if(!hasVersions(fw)) continue;
        if(selected.firmwareClass && fw.class !== selected.firmwareClass) continue;
        (groups[fw.class || 'other'] ??= []).push(fw);
      }
      // known classes first, in their defined order
      const order = [...Object.keys(firmwareClasses), ...Object.keys(groups)];
      return Object.fromEntries([...new Set(order)].filter(cls => groups[cls]).map(cls => [cls, groups[cls]]));
    });

    const downloads = computed(() => {
      const { device } = selected;
      if(!currentVersion.value || currentVersion.value.customFile) return [];
      const files = currentVersion.value.files.map(file => ({ title: file.title, href: firmwareUrl(config, file) }));
      if(device.type === 'nrf52') {
        if(device.erase) {
          const eraseUf2 = device.erase.replace('.zip', '.uf2');
          files.push({ title: eraseUf2, href: `${config.staticPath}/${eraseUf2}` });
        }
        for(const bootloader of device.bootloader ?? []) {
          files.push({ title: bootloader, href: `${config.staticPath}/${bootloader}` });
        }
      }
      return files;
    });

    // --- navigation ---

    const selectFirmware = (firmware) => {
      selected.wipe = false;
      selected.stock = false;
      selected.firmware = firmware;
      selected.version = firmware && Object.keys(firmware.version).find(v => firmware.version[v].files.length > 0);
    };

    const applySelection = ({ device, firmware, version, firmwareClass }) => {
      selected.device = device;
      selected.firmwareClass = firmwareClass;
      selectFirmware(firmware);
      if(version) selected.version = version;
    };

    const stepBack = () => {
      if(selected.firmware) {
        // custom files have no role screen to go back to
        if(currentVersion.value?.customFile) selected.device = null;
        selectFirmware(null);
        return;
      }
      selected.device = null;
      selected.firmwareClass = null;
    };

    const resetFlashing = async () => {
      await releaseFlasher(flashing.instance);
      Object.assign(flashing, { instance: null, active: false, phase: '', percent: 0, log: '', error: '', dfuComplete: false });
      selected.wipe = false;
    };

    const retry = resetFlashing;
    const close = () => location.reload();

    const migration = shallowRef(null);
    const backups = new Map();
    const releaseBackup = mac => {
      const url = backups.get(mac);
      if(url) URL.revokeObjectURL(url);
      backups.delete(mac);
      flashing.backupUrl = '';
    };
    const reviewMigration = ({ mac, backup, ...details }) => new Promise(resolve => {
      if(backup && (!details.resume || !backups.has(mac))) {
        releaseBackup(mac);
        backups.set(mac, URL.createObjectURL(backup));
      }
      const url = backup && backups.get(mac);
      flashing.backupUrl = url;
      migration.value = {
        url, ...details,
        choose(action) {
          if(action === 'erase' && !confirm('Erase this device? This deletes your identity, passwords, and all other data.')) return;
          migration.value = null;
          if(action === 'cancel' && !details.resume) releaseBackup(mac);
          flashing.phase = action === 'cancel' ? 'Disconnecting...' : 'Flashing...';
          flashing.percent = 0;
          resolve(action);
        },
      };
    });

    // --- URL sync ---

    const currentPath = computed(() => {
      if(serialCon.opened) return CONSOLE_PATH;
      // a local file can't be linked to
      if(currentVersion.value?.customFile) return '/';
      return buildPath(config, selected);
    });

    // keeps ?config= and ?iframe= across navigation
    const setLocation = (path, replace) => history[replace ? 'replaceState' : 'pushState'](null, '', path + location.search);

    watch(currentPath, (path) => {
      if(location.pathname === path) return;
      setLocation(path, isSamePage(location.pathname, path));
    });

    // restores the selection from the URL, then normalizes the URL in place (e.g. adds the default version)
    const applyLocation = () => {
      applySelection(parsePath(config, location.pathname));
      setLocation(currentPath.value, true);
    };

    window.addEventListener('popstate', () => {
      if(flashing.active && !flashing.error && flashing.percent < 100) {
        migration.value?.choose('cancel');
        setLocation(currentPath.value, true);
        return;
      }
      if(serialCon.opened) closeSerialCon();
      flashing.active = false;
      flashing.log = '';
      flashing.error = '';
      applyLocation();
    });

    // GitHub Pages 404.html sends unknown paths back as /?redirect=/device/...
    const redirect = new URLSearchParams(location.search).get('redirect');
    if(redirect?.startsWith('/') && !redirect.startsWith('//')) {
      history.replaceState(null, '', redirect);
    }
    applyLocation();

    // --- serial console ---

    const openSerialGUI = () => {
      window.open('https://config.meshcore.io', 'meshcore_config', 'directories=no,titlebar=no,toolbar=no,location=no,status=no,menubar=no,scrollbars=no,resizable=no,width=1000,height=800');
    };

    const openSerialCon = async () => {
      const serialConsole = serialCon.instance = new SerialConsole(await serialAPI.requestPort());

      serialCon.content =
        '-------------------------------------------------------------------------\n' +
        'Welcome to MeshCore serial console.\n' +
        'Click on the cursor to get all supported commands.\n' +
        '-------------------------------------------------------------------------\n\n';

      serialConsole.onOutput = (text) => { serialCon.content += text };
      serialConsole.connect();
      serialCon.opened = true;
      await nextTick();
      consoleEditBox.value.focus();
    };

    const closeSerialCon = async () => {
      serialCon.opened = false;
      await serialCon.instance.disconnect();
    };

    const sendCommand = async (text) => {
      const consoleEl = consoleWindow.value;
      serialCon.edit = '';
      await serialCon.instance.sendCommand(text);
      setTimeout(() => consoleEl.scrollTop = consoleEl.scrollHeight, 100);
    };

    const showMessage = (text, icon = '', displayMs = 2000) => {
      Object.assign(snackbar, { class: 'active', text, icon });
      setTimeout(() => Object.assign(snackbar, { class: '', text: '', icon: '' }), displayMs);
    };

    const consoleMouseUp = () => {
      const selection = window.getSelection().toString();
      if(selection.length) {
        navigator.clipboard.writeText(selection);
        showMessage('text copied to clipboard');
      }
      consoleEditBox.value.focus();
    };

    // --- flashing ---

    const dfuMode = async () => {
      await Dfu.forceDfuMode(await serialAPI.requestPort({}));
      flashing.dfuComplete = true;
    };

    const customFirmwareLoad = async (ev) => {
      const file = ev.target.files[0];
      if(!file) return;
      const esp32 = /\.bin$/i.test(file.name);
      const merged = esp32 && (isMergedImage(file.name) || await hasMergedLayout(file));
      selected.device = {
        name: 'Custom device',
        type: esp32 ? 'esp32' : 'nrf52',
      };

      selected.wipe = false;
      selected.stock = false;

      selected.firmware = {
        icon: 'unknown_document',
        title: file.name,
        version: {
          [file.name]: { customFile: true, merged, files: [{ type: merged ? 'flash-wipe' : 'flash', file }] },
        },
      };
      selected.version = file.name;
    };

    const nrfErase = async () => {
      if(flashing.active || eraser.active) return;
      const { device } = selected;
      if(!(device.type === 'nrf52' && device.erase)) {
        console.error('nRF erase called for non-nrf device or device.erase is not defined');
        return;
      }

      eraser.active = true;
      try {
        const data = await downloadFirmware(device.erase, config);
        const dfu = new Dfu(await serialAPI.requestPort({}));
        await flashNrf52(dfu, data, (progress) => { eraser.percent = progress });
        flashing.dfuComplete = false;
        setTimeout(() => alert('Device erase firmware has been flashed and flash has been erased.\nYou can flash MeshCore now.'), 200);
      }
      catch(e) {
        alert(`${e.message}\nDid you put the device into DFU mode before attempting erasing?`);
        eraser.percent = 0;
      }
      finally {
        eraser.active = false;
      }
    };

    const flashDevice = async () => {
      if(flashing.active || eraser.active) return;
      const { device, firmware, wipe } = selected;
      const esp32 = device.type === 'esp32';
      const files = currentVersion.value.files;
      const family = firmware.class ?? device.class;
      const stock = currentVersion.value.customFile ? selected.stock : family === 'community';
      const checkLayout = family === 'observer' || (stock && !firmware['github-zephcore']);
      const file = pickFlashFile(files, { esp32, wipe, checkLayout });
      if(!file) {
        alert('Cannot find configuration for flash file! please report this to Discord.');
        return;
      }

      const selection = {
        address: esp32Address(file),
        eraseAll: wipe,
        paired: files.some(f => f.type === 'flash-update'),
        stock,
        chip: device.chip,
      };
      Object.assign(flashing, { active: true, backupUrl: '', percent: 0, phase: 'Downloading firmware...' });
      const onProgress = percent => {
        flashing.phase = 'Flashing...';
        flashing.percent = percent;
      };
      try {
        const data = file.file ?? await downloadFirmware(file.name, config);
        flashing.phase = 'Select a device...';
        const port = await serialAPI.requestPort({});
        flashing.phase = esp32 ? 'Checking device...' : 'Flashing...';
        if(esp32) {
          const written = await flashEsp32(port, data, {
            ...selection,
            review: reviewMigration,
            onVerified: releaseBackup,
            onRetry: message => {
              flashing.phase = message;
              flashing.percent = 0;
            },
            onReadProgress: fraction => {
              flashing.phase = 'Backing up data...';
              flashing.percent = Math.floor(fraction * 99);
            },
            terminal: log,
            onProgress,
            onLoader: (loader) => { flashing.instance = loader },
          });
          if(!written) await resetFlashing();
        }
        else {
          const dfu = flashing.instance = new Dfu(port);
          await flashNrf52(dfu, data, onProgress);
        }
      }
      catch(e) {
        if(e.name === 'NotFoundError') return resetFlashing();
        flashing.error = e.message;
      }
    };

    return {
      config, logoFile, isIframe, commandReference, firmwareClasses, WEB_SERIAL_UNSUPPORTED,
      displayWelcomeBanner, dismissWelcomeBanner() {
        localStorage.setItem('welcomeBannerDismissed', '1');
        displayWelcomeBanner.value = false;
      },
      snackbar,
      selected, flashing, migration, eraser, serialCon,
      deviceFilterText, deviceFilter, hoveredDevice, devices, deviceFirmwareByClass,
      currentVersion, notice, downloads, fwValue, formatChangeLog,
      selectFirmware, stepBack, retry, close,
      consoleEditBox, consoleWindow, consoleMouseUp, openSerialCon, closeSerialCon, sendCommand, openSerialGUI,
      dfuMode, nrfErase, flashDevice, customFirmwareLoad,
    };
  };
}
