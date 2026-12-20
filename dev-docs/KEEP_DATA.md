# ESP32 data migration

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the site root and open
[localhost](http://localhost:8000/) in Chrome. Web Serial needs localhost
or HTTPS. Close other programs using the serial port.

## What gets written

**Keep my data** checks the device against the selected merged firmware.
For a matching MeshCore catalog layout, only the app at `0x10000` is
updated. An app-only upload never changes the partition table.

For a layout change the flasher reads the original SPIFFS, checks each
transfer with the ESP stub's MD5, then offers a backup before any write.
It skips unchanged NVS sectors, writes the bootloader, table and app,
then writes the rebuilt SPIFFS and verifies each region. A power or USB
interruption can still leave the device partly flashed.

The rebuilt filesystem omits the regenerable `/bl/` cache. Stock targets
also omit `/mqtt.json`. For custom merged uploads, select **Stock MeshCore**
when returning to stock. The flasher cannot infer the firmware family from
a partition table. Migration does not securely erase unused flash.

The review lists damaged files by name. **Keep my data** skips those files
and copies the others. If `/contacts3` is damaged, the radio starts with
an empty contact list. The raw backup still includes the damaged files.

The flasher refuses to migrate if `/identity/_main.id` or `/prefs.json`
is damaged, if it can't safely identify the files, if NVS
moves or changes size, or if the retained files would use more than 75%
of the available pages after reserving two blocks for garbage collection.
Cancel to leave the original data in place. **Erase device** wipes the
whole chip.

## Raw backup

Treat `meshcore-partitions-spiffs.bin` as a secret. It contains the private
key, passwords, and potentially deleted data. Store it securely outside
the site directory. The browser creates it locally.

* Bytes `0x0000` through `0x0bff` are the original partition table from
  flash offset `0x8000`.
* The remaining bytes are the original SPIFFS partition, including its
  lookup pages. Its original address and size are in the table's data
  entry with subtype `0x82`.

The backup excludes firmware and NVS. There is no browser restore command.
Do not flash the combined file as firmware.

## Verification

Run `node scripts/test-spiffs.mjs` and `node scripts/test-repartition.mjs`.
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
