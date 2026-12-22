# ESP32 data migration

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the site root and open
[localhost](http://localhost:8000/) in Chrome. Web Serial needs localhost
or HTTPS. Close other programs using the serial port.

## Before writing

**Flash!** locks the selected firmware, **Keep my data** or **Erase device**,
and the Stock setting through download, review and flashing. The flasher
checks the connected chip's MAC for an unfinished migration first.

A merged image needs a valid partition table at `0x8000`, including erased
bytes after any MD5 entry. The bootloader and apps must have ESP image
headers for the connected chip. The flasher checks segment lengths, checksum
space and any declared trailing hash against the image and partition limits.
These checks do not authenticate the firmware.

An app-only `.bin` must begin with `0xE9` and fit the boot app partition in
the device's current table. **Erase device** needs a merged image because
an app-only file can't replace the bootloader and partition table.

## What gets written

For a matching MeshCore catalog layout, **Keep my data** updates the boot
app and clears the OTA selection. App-only updates use the same rule.
The flasher writes `0xff` to the OTA data partition at its table address.
This selects `ota_0` on MeshCore layouts, even if the device last ran
`ota_1`. Layouts with a factory app boot that app first.

Before leaving storage in place, the flasher verifies the first 4 KiB
SPIFFS block and checks its magic against the partition size. If storage
looks empty or damaged, choose **Continue anyway**, **Erase device** (merged
images only), or **Cancel**. Continuing can lose your identity and settings.
The magic check alone can't detect every damaged file.

For a storage change, the flasher reads the original SPIFFS, checks each
transfer with the ESP stub's MD5 and offers a raw backup before writing.
Keep writes only the following ranges, with a separate MD5 check for each.

* The bootloader region below `0x8000` and the partition table sector.
* The OTA data partition and the app images present in the target table,
  trimmed to their image lengths.
* The rebuilt SPIFFS at the new address.

NVS, other data partitions such as `nvs_keys`, `phy_init` and `coredump`,
and gaps between target partitions are left alone. If the SPIFFS ranges
are disjoint, the new SPIFFS is written first. If they overlap, writes
outside the old SPIFFS finish first. The table is always written last
during migration. An interruption can still leave the device unable to boot.

## Recovery after interruption

When you approve a migration, the flasher saves the raw backup, rebuilt
SPIFFS, target table, storage address and size, and original firmware
selection in the browser's IndexedDB under the chip MAC. It waits for that
transaction to commit before writing. The backup link remains available
during flashing and on failure. The record is deleted after every write
has verified.

Reconnect the same device using the same site and browser profile. Start
a flash and choose **Resume migration**. You can download the backup again.
Resume uses the saved firmware and rewrites the full plan, including SPIFFS,
without reading the partly flashed storage. A new firmware or erase selection
doesn't override this recovery. Cancel leaves the record available for later.

The local record contains secrets. Clearing site data, closing a private
session or losing browser storage can remove the recovery copy. Keep a
separate download. The flasher stops if it can't check for a pending
migration or save a new one.

The flasher starts at 115200 baud and tries 921600 for a full backup.
If changing speed or verifying a read fails, it reconnects, checks the MAC
and retries the read at 115200. A high-speed write failure retries the same
plan at 115200. If that attempt also fails, reconnect to resume the migration.

## File checks

A rebuilt filesystem omits the regenerable `/bl/` cache and keeps every
other file. `/mqtt.json` is kept for stock targets too: stock firmware
ignores it, and it restores the observer settings if the node returns to
an observer build. It holds broker credentials, so it stays in the backup
and on the device. For custom merged uploads, select **Stock MeshCore**
when returning to stock. A partition table alone can't identify the
firmware family.

Keep stops if a preferences file exists without a 96-byte
`/identity/_main.id`, if a present identity has the wrong size, or if
`/prefs.json` isn't valid UTF-8 JSON. The identity and all preferences,
including `/com_prefs`, `/node_prefs` and `/new_prefs`, must be readable
and nonempty when present. Inconsistent lookup entries, live headers,
page references and file sizes count as damage.

The review lists damaged files by name. **Keep my data** skips damaged
noncritical files. If `/contacts3` is damaged, the radio starts with an
empty contact list. The raw backup still includes the damaged files.

Migration also stops if the flasher can't identify the files safely,
if NVS moves or changes size, or if retained files would use more than
75% of the pages available after reserving two blocks for garbage
collection. Cancel leaves the original data in place before writing.
**Erase device** wipes the whole chip. Migration does not securely erase
unused flash.

## Raw backup

Treat `meshcore-partitions-spiffs.bin` as a secret. It contains the private
key, passwords, and potentially deleted data. Store it securely outside
the site directory. The browser creates it locally.

* Bytes `0x0000` through `0x0bff` are the original partition table from
  flash offset `0x8000`.
* The remaining bytes are the original SPIFFS partition, including its
  lookup pages. Its original address and size are in the table's data
  entry with subtype `0x82`.

The download excludes firmware and NVS. Resume uses the saved browser record.
Do not flash the combined file as firmware.

## Verification

Use Node.js 22.15 or later. Run `node scripts/test-spiffs.mjs` and `node scripts/test-repartition.mjs`.
The first script uses PlatformIO's Arduino ESP32 mkspiffs when installed.
An explicit executable path can be passed as its first argument.
`node scripts/test-flasher-port.mjs` also checks the live release catalog.

For both hardware checks, start with a known-good test node and a separate
full flash backup. Record the public identity and relevant configuration.
Download the offered backup and cancel once. Verify the original node
still boots unchanged, then repeat and choose **Keep my data**. Wait for
verification and reset. Repeat the update to check the unchanged layout.

1. **Waveshare ESP32-S3, 4 MB.** Start with 128 KiB SPIFFS at `0x3d0000`.
   Use **Custom Firmware** with the merged 384 KiB companion build. Check
   for SPIFFS at `0x390000`, size `0x60000`. Verify the identity, contacts,
   channels, preferences, password and MQTT settings across a power cycle.
2. **Station G2.** Start with a stock repeater. Select the Station G2
   observer repeater. Verify SPIFFS at `0xc90000`, size `0x360000`,
   the same identity, admin login, radio settings and ACL. Confirm the
   node accepts new settings and retains them across a power cycle.
