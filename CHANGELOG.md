# MeshCore Observer — Changelog

Changes to the MQTT observer / bridge work <a href="https://github.com/agessaman/MeshCore/tree/mqtt-bridge-implementation-flex" target="_blank" rel="noopener" style="vertical-align:middle;text-decoration:none;"><img src="/img/GitHub_Invertocat_White.svg" alt="GitHub" style="height:1em;width:1em;vertical-align:text-bottom;margin-right:0.25em;"></a> that powers the firmware offered on [observer.gessaman.com](https://observer.gessaman.com/). Newest changes are at the top.

**Legend:** **New** = new capability · **Fix** = bug fix · **Improvement** = enhancement to
existing behavior · **Internal** = refactor / under-the-hood · **Docs** = documentation ·
**Build** / **CI** = build system & automation. **⬆ Upstream sync** marks a merge of the
upstream MeshCore `dev` branch, which generally pulls in a new MeshCore software version.

### December 2026

- **Fix** — Move radio watchdog error flag to bit 4  <sub>2026-12-06 · `b76895b8`</sub>
- **Docs** — Update firmware notes for v1.19.0  <sub>2026-12-03 · `4d2919de`</sub>
- **CI** — Bump observer channel base version to v1.19.0  <sub>2026-12-03 · `fe197bd1`</sub>
- **Fix** · `webconfig` — Keep a rejected admin password an error; mask get ro.password  <sub>2026-12-03 · `cec1e6c2`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-12-03 · `30b953c0`</sub>
- **Change** — Track shared-password logins in RAM, tighten eviction and passwords  <sub>2026-12-02 · `0b1713f8`</sub>
- **New** — Add a read-only password for repeaters and sensors  <sub>2026-12-02 · `50b7dd73`</sub>
- **Fix** — Harden upstream telemetry push and repair upstream UI wiring  <sub>2026-12-01 · `5920bf9e`</sub>
- **Fix** — Address review of the upstream merge  <sub>2026-12-01 · `98c27953`</sub>
- **Fix** · `webui` — Meet WCAG AA contrast and minimum text size  <sub>2026-12-01 · `ad179ac7`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-12-01 · `82600edf`</sub>

### November 2026

- **CI** · `poll` — Offer ota branch poll on the Heltec V3 repeater observer  <sub>2026-11-29 · `b2cd78e4`</sub>
- **CI** · `ota` — Let the Xiao S3, Xiao S3 WIO and ThinkNode M7 switch to the poll channel  <sub>2026-11-28 · `6b846f10`</sub>
- **Fix** · `thinknode-m7` — Bump ESP32-CH390 so the boot probe can read the PHY link  <sub>2026-11-28 · `481519aa`</sub>
- **New** — Support switching Observer firmware to and from poll  <sub>2026-11-28 · `8d4978d7`</sub>
- **Fix** · `alerts` — Treat an outage start newer than now as zero elapsed  <sub>2026-11-16 · `d655c5f1`</sub>
- **Fix** · `mqtt` — Drop the link-outage hold once a renewal reconnect is accepted  <sub>2026-11-11 · `10c48556`</sub>
- **Fix** · `mqtt` — Count a renewal or queued reconnect as the link-recovery attempt  <sub>2026-11-11 · `ebf660d4`</sub>
- **Fix** · `mqtt` — Allow for the link poll delay in the flap floor  <sub>2026-11-11 · `0ce7e63d`</sub>
- **Fix** · `mqtt` — Restore the guard after local rejections and refresh aged queued tokens  <sub>2026-11-11 · `333c3907`</sub>
- **Fix** · `mqtt` — Hold token renewal bounces for the cross-slot guard  <sub>2026-11-11 · `c5a2d0eb`</sub>
- **Fix** · `mqtt` — Measure the link flap floor to the session's end  <sub>2026-11-11 · `fbfb35d2`</sub>
- **Fix** · `mqtt` — Stop link outages from climbing the reconnect ladder  <sub>2026-11-11 · `1e76aae9`</sub>
- **Fix** · `mqtt` — Keep the full guard while a closed session's disconnect is owed  <sub>2026-11-11 · `c1e9fa1e`</sub>
- **Fix** · `webconfig` — Rebind port 80 right after a stop  <sub>2026-11-11 · `0aa1ba25`</sub>
- **Fix** · `mqtt` — Keep the full guard for a reconnect issued over a pending attempt  <sub>2026-11-11 · `2b5f6c62`</sub>
- **Fix** · `mqtt` — Let a reconnect follow the previous handshake instead of a fixed 15 s  <sub>2026-11-11 · `cfcda2be`</sub>
- **Docs** · `mqtt` — Troubleshoot slots that drop on a weak WiFi uplink  <sub>2026-11-11 · `a988a14a`</sub>
- **CI** — Skip observer firmware builds for crash-collector-only changes  <sub>2026-11-11 · `879c331f`</sub>
- **Change** — Stop rewriting collector state for routine statuses  <sub>2026-11-11 · `8ed7666a`</sub>
- **Fix** · `wifi` — Report link-up as soon as the station connects  <sub>2026-11-11 · `fd5f4227`</sub>
- **Fix** · `wifi` — Join the strongest AP when several share the SSID  <sub>2026-11-11 · `46a2f658`</sub>
- **Fix** · `mqtt` — Raise the network timeout to 3.5 s so a resent SYN can land  <sub>2026-11-11 · `8baf2ffe`</sub>
- **Change** — Batch collector snapshots and flush on clean shutdown  <sub>2026-11-11 · `691424a1`</sub>
- **Change** — Make crash collection boot-aware and durable  <sub>2026-11-11 · `3bc10793`</sub>
- **Fix** · `ota` — Keep the 409 for an upload rejected as a conflict  <sub>2026-11-11 · `87aa9bc2`</sub>
- **Fix** · `ota` — Run the check worker on core 0 so its stack is reclaimed  <sub>2026-11-11 · `90d1ae92`</sub>
- **Fix** · `sensor` — Run the deferred OTA restart from the sensor loop  <sub>2026-11-11 · `622e123f`</sub>
- **New** — Add an MQTT crash-report collector for observer status topics  <sub>2026-11-11 · `2b6f6372`</sub>
- **Change** — Keep the link check ahead of ota check  <sub>2026-11-11 · `9c3f35e3`</sub>
- **Fix** · `ota` — Send the upload reply before restarting  <sub>2026-11-11 · `9301174a`</sub>
- **Build** — Cap the AsyncTCP task stack on non-PSRAM observers  <sub>2026-11-11 · `dedb33bd`</sub>
- **Change** — Run ota check off the loop task  <sub>2026-11-11 · `159e1151`</sub>
- **Change** — Make MQTT self-heal opt-in  <sub>2026-11-11 · `a2534d8b`</sub>
- **Fix** · `mqtt` — Lock the NTP diagnostic snapshot copy  <sub>2026-11-10 · `96a5b0ab`</sub>
- **Fix** · `mqtt` — Fit a max-width crash field in status JSON  <sub>2026-11-10 · `90a1a144`</sub>
- **Change** — Settle late MQTT stop acknowledgments before returning  <sub>2026-11-10 · `a38f0b7b`</sub>
- **Fix** · `mqtt` — Retry a missed publish scratch allocation  <sub>2026-11-10 · `b716d33f`</sub>
- **Change** — Limit all-slots-down recovery to one reboot per outage  <sub>2026-11-10 · `f68249de`</sub>
- **Change** — Abort incomplete updates after pull OTA failures  <sub>2026-11-10 · `72c0b8e1`</sub>
- **Change** — Abort abandoned manual OTA uploads on disconnect  <sub>2026-11-10 · `28fbe6c6`</sub>
- **Change** — Defer self-heal during pending OTA and config saves  <sub>2026-11-10 · `7bc86519`</sub>
- **CI** — Run build script tests and native_jwt_helper env  <sub>2026-11-10 · `eb11fef0`</sub>
- **Docs** — Document mqtt.stacks and crash report commands  <sub>2026-11-10 · `7751ee82`</sub>
- **Docs** — Add self-heal, crash report and diagnostics to release notes  <sub>2026-11-10 · `bd9d3fc6`</sub>
- **Docs** — Describe reduced TLS release builds and V3 measurements  <sub>2026-11-10 · `fda23612`</sub>
- **Change** — Log the reduced TLS outbound record size  <sub>2026-11-10 · `c7a99b51`</sub>
- **Build** — Enable automatic reduced TLS for observer releases  <sub>2026-11-10 · `6c7df5a7`</sub>
- **Build** — Pin and cache reduced TLS release archives  <sub>2026-11-10 · `86ecda65`</sub>
- **Build** — Select reduced TLS for non-PSRAM observers  <sub>2026-11-10 · `75610dfc`</sub>
- **Change** — Clear the self-heal counter while the bridge is deliberately off  <sub>2026-11-10 · `93d17b92`</sub>
- **Change** — Sample connected slots atomically and bound the reachability probe  <sub>2026-11-10 · `e267254c`</sub>
- **Change** — Confirm self-heal reboots and respect OTA and bridge restarts  <sub>2026-11-10 · `51e00160`</sub>
- **Change** — Drop pending self-heal alerts when disabled or updating  <sub>2026-11-10 · `9f2f2560`</sub>
- **Change** — Report the last self-heal cause and count in status  <sub>2026-11-10 · `2a7b2fdb`</sub>
- **New** — Add set/get mqtt.selfheal  <sub>2026-11-10 · `5c9085af`</sub>
- **Change** — Drive the MQTT self-heal policy from the bridge control poll  <sub>2026-11-10 · `baefed3a`</sub>
- **Change** — Track NTP reachability evidence and expose self-heal state  <sub>2026-11-10 · `6f8f592a`</sub>
- **Change** — Gate the self-heal all-slots-down cause on reachability  <sub>2026-11-10 · `0f642534`</sub>
- **Change** — Run dns_gethostbyname on the lwIP thread  <sub>2026-11-10 · `613f802e`</sub>
- **Change** — Capture bridge state for OTA after the outbound drain  <sub>2026-11-10 · `d66ef8a3`</sub>
- **Change** — Arm the reconnect guard from the reconfigure's outcome  <sub>2026-11-10 · `8572c987`</sub>
- **Change** — Report the last panic from the flash core dump  <sub>2026-11-10 · `a54ac399`</sub>
- **Change** — Move bridge lifecycle sequencing out of MyMesh  <sub>2026-11-10 · `b9caad29`</sub>
- **Change** — Hold first slot setups while the network link is down  <sub>2026-11-10 · `fdf78b3e`</sub>
- **Change** — Format a crash record for the CLI and status payload  <sub>2026-11-10 · `2820b900`</sub>
- **New** — Add ObserverBridgeControl for bridge lifecycle sequencing  <sub>2026-11-10 · `330bbd1b`</sub>
- **Change** — Let a first slot setup follow the previous one's handshake  <sub>2026-11-10 · `494931ff`</sub>
- **Change** — Apply one slot reconfigure per pass under the reconnect guard  <sub>2026-11-10 · `7458d6ad`</sub>
- **Change** — Start initial MQTT slots through the guarded deferred path  <sub>2026-11-10 · `12e67100`</sub>
- **Change** — Keep the JWT self-check off the mint buffers' stack  <sub>2026-11-10 · `7385cdf3`</sub>
- **Change** — Keep the last NTP diagnostic when a probe is interrupted  <sub>2026-11-10 · `984b294e`</sub>
- **Change** — Drop the stack fallback buffers on the MQTT task  <sub>2026-11-10 · `33f78746`</sub>
- **Build** — Pin AsyncTCP to the resolved 3.5.0  <sub>2026-11-10 · `2aabb89f`</sub>
- **Change** — Make the NTP diagnostic non-blocking  <sub>2026-11-10 · `088a7766`</sub>
- **Change** — Report reset reason, minimum heap and stack headroom  <sub>2026-11-10 · `f478ec64`</sub>
- **Change** — Use a small task stack for the manifest check  <sub>2026-11-10 · `03d43acc`</sub>
- **Change** — Move manifest OTA out of ESP32Board.cpp  <sub>2026-11-10 · `cda9f867`</sub>
- **Change** — Settle after a clean MQTT stop inside MQTTBridge::end()  <sub>2026-11-10 · `c6a43bb4`</sub>
- **Change** — Install the mbedTLS allocator once per boot  <sub>2026-11-10 · `6d1e7bec`</sub>
- **New** — Add self-heal reboot policy with host tests  <sub>2026-11-10 · `a8c82485`</sub>
- **Change** — Shrink repeater history on non-PSRAM boards  <sub>2026-11-10 · `2da7bb4a`</sub>
- **Fix** — Realign files left behind by an old upstream-merge revert  <sub>2026-11-10 · `f19e2b79`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-11-10 · `b6b624ad`</sub>
- **CI** — Skip observer builds for test-only changes  <sub>2026-11-08 · `1cdafda7`</sub>
- **Fix** · `mqtt` — Rename meshcore-analyzer preset to meshcore-analyzer-eu  <sub>2026-11-08 · `a27e686d`</sub>
- **Fix** · `mqtt` — Invalidate link retry when a connect races the link-up pass  <sub>2026-11-08 · `461c9a06`</sub>
- **Fix** · `mqtt` — Apply breaker interval only after save; bound parse; clear stale link retry  <sub>2026-11-08 · `09904339`</sub>
- **New** · `mqtt` — Configurable breaker probe interval; link-recovery retry always attempts  <sub>2026-11-08 · `1611a26f`</sub>
- **New** · `mqtt` — Add meshcore-analyzer broker preset  <sub>2026-11-07 · `95e61317`</sub>
- **New** · `mqtt` — Opt meshat.se, rflab and virginiamesh into auto neighbors  <sub>2026-11-07 · `bad8abf6`</sub>
- **New** · `mqtt` — Add virginiamesh broker preset  <sub>2026-11-07 · `334e5108`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-11-06 · `322cd638`</sub>
- **New** · `mqtt` — Per-slot neighbors override (mqttN.neighbors auto|on|off)  <sub>2026-11-04 · `fd3306c7`</sub>
- **New** · `mqtt` — Opt cascadiamesh, chimesh and meshmapper into auto neighbors  <sub>2026-11-04 · `a2372240`</sub>
- **Fix** · `mqtt` — Keep explicit neighbors off across rollback; review fixes  <sub>2026-11-04 · `30d56837`</sub>
- **New** · `mqtt` — Per-preset automatic neighbors publishing  <sub>2026-11-04 · `c5d087b0`</sub>
- **New** · `mqtt` — Add comchan broker preset  <sub>2026-11-04 · `5c5a2235`</sub>
- **New** — Support switching Observer firmware to and from poll  <sub>2026-11-28 · `6fe70a5c`</sub>
- **Fix** · `ota` — Raise HTTPUpdate timeout to 30 s  <sub>2026-11-08 · `80563704`</sub>
- **CI** — Skip observer builds for test-only changes  <sub>2026-11-08 · `303c21ce`</sub>
- **Fix** · `mqtt` — Rename meshcore-analyzer preset to meshcore-analyzer-eu  <sub>2026-11-08 · `f28d25fa`</sub>
- **New** · `mqtt` — Add meshcore-analyzer broker preset  <sub>2026-11-07 · `0e342e07`</sub>
- **New** · `mqtt` — Add virginiamesh broker preset  <sub>2026-11-07 · `b715f75c`</sub>
- **New** · `mqtt` — Add comchan broker preset  <sub>2026-11-04 · `c0847cbd`</sub>

### October 2026

- **New** · `mqtt` — Add sacmesh broker preset  <sub>2026-10-24 · `5c5c8329`</sub>
- **Fix** · `wifi` — Keep the TX power cap in effect across reconnects and APs  <sub>2026-10-22 · `405a7d52`</sub>
- **New** · `wifi` — Runtime WiFi TX power control (wifi.txpower)  <sub>2026-10-22 · `45cf7eb7`</sub>
- **Docs** — Update firmware notes for v1.18.0  <sub>2026-10-20 · `7b743985`</sub>
- **Fix** · `mqtt` — Build slot topics from a worker-owned IATA copy  <sub>2026-10-20 · `01432e4d`</sub>
- **Docs** — Refresh observer docs and document ota commands  <sub>2026-10-18 · `f339beb2`</sub>
- **New** · `repeater` — Set ADC multiplier during MyMesh initialization  <sub>2026-10-18 · `480c540b`</sub>
- **Change** · `gitignore` — Add impeccable.json to .gitignore  <sub>2026-10-14 · `10612f7d`</sub>
- **Fix** · `rak3401` — Sleep onboard SX1262 before boot voltage check  <sub>2026-10-16 · `d58042d8`</sub>
- **New** · `rak3401` — Auto-sleep optional onboard SX1262  <sub>2026-10-16 · `de5d6697`</sub>
- **Docs** — Firmware notes mention ota branch channel switching  <sub>2026-10-03 · `a0eaa624`</sub>
- **New** · `mqtt` — Add sacmesh broker preset  <sub>2026-10-24 · `e11a45e7`</sub>
- **Docs** — Update firmware notes for v1.18.0  <sub>2026-10-20 · `7a855310`</sub>
- **Docs** — Firmware notes mention ota branch channel switching  <sub>2026-10-03 · `ff508d54`</sub>
- **Docs** — Refresh observer docs and document ota commands  <sub>2026-10-18 · `401d1c6a`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-10-13 · `14b487da`</sub>
- **Fix** · `radiolib` — Keep LR1121 tx power valid across sub-GHz and 2.4 GHz  <sub>2026-10-11 · `f6a6f3db`</sub>
- **Fix** · `radiolib` — Keep LR1121 tx power valid across sub-GHz and 2.4 GHz  <sub>2026-10-11 · `eac6e66b`</sub>
- **New** · `variants` — Add Waveshare S3 LR1121 MQTT observer envs  <sub>2026-10-11 · `018c5e7d`</sub>
- **New** · `variants` — Add Waveshare ESP32-S3-LR1121  <sub>2026-10-11 · `51fc3ac5`</sub>
- **New** · `variants` — Add Waveshare ESP32-S3-LR1121  <sub>2026-10-11 · `3d1a5d4c`</sub>
- **New** · `mqtt` — Add opt-in advert signature check before publishing  <sub>2026-10-07 · `e53755a5`</sub>
- **Fix** · `network` — Snapshot and restore every lwIP DNS slot  <sub>2026-10-04 · `a24dade1`</sub>
- **New** · `cli` — Add get link.dns for resolver, gateway and lease DNS  <sub>2026-10-04 · `274997e9`</sub>
- **New** · `ota` — Dev stores /mqtt.json, so its state generation is 2  <sub>2026-10-03 · `a0856bed`</sub>
- **Fix** · `ota` — Skip the bare compat search literal when scanning an image  <sub>2026-10-03 · `8ec31dda`</sub>
- **Fix** · `ota` — Refuse a channel switch to a build that cannot carry this node  <sub>2026-10-03 · `ed8af1b7`</sub>
- **Fix** · `ota` — Flash the channel ota update checked, not a later ota branch  <sub>2026-10-03 · `f652e7d1`</sub>
- **Fix** · `ota` — Always offer another channel's image, even from the same commit  <sub>2026-10-03 · `a1943a8e`</sub>
- **CI** · `ota` — Verify each published binary's native channel by tag  <sub>2026-10-03 · `65d80bc9`</sub>
- **New** · `ota` — Prod/beta channel names for ota branch, with stable/dev aliases  <sub>2026-10-03 · `9c65e198`</sub>
- **Build** · `ota` — Point the stable/dev channel bases at observer.gessaman.com  <sub>2026-10-03 · `4afb3f7e`</sub>
- **Fix** · `ota` — Compare by commit hash when targeting another channel  <sub>2026-10-03 · `2633b426`</sub>

### September 2026

- **Change** — Reapply runtime RX boosted gain on SX126x AGC reset  <sub>2026-09-23 · `a94f510f`</sub>
- **Change** — Default AGC reset interval to 32 s  <sub>2026-09-23 · `f4f394c0`</sub>
- **Change** — Answer FEM requests strictly in arrival order  <sub>2026-09-23 · `dc539d2d`</sub>
- **Change** — Reach FEM gain through the board's radio.fem CLI commands  <sub>2026-09-23 · `720f0f15`</sub>
- **New** — Add radio chip boosted RX gain control  <sub>2026-09-23 · `c387fc22`</sub>
- **Change** — Keep FEM replies ordered and deliverable; drop Wio FEM control  <sub>2026-09-23 · `9235d761`</sub>
- **Change** — Only set USB TX buffer size on HWCDC builds  <sub>2026-09-23 · `5a6027d3`</sub>
- **New** — Add AGC reset interval and FEM gain control (protocol v2)  <sub>2026-09-23 · `5527a26f`</sub>
- **Fix** · `mqtt` — Exclude unready slots from slot health and keep cf monotonic  <sub>2026-09-26 · `7d0a602b`</sub>
- **Fix** · `mqtt` — Count only failed starts, not rejected reconnects, in cf  <sub>2026-09-26 · `f37445f8`</sub>
- **Fix** · `mqtt` — Count failed starts and ignore bounced sessions in cf  <sub>2026-09-26 · `6390763c`</sub>
- **Fix** · `mqtt` — Count connect failures from a flag set before the attempt  <sub>2026-09-26 · `73098a44`</sub>
- **New** · `mqtt` — Count connect failures and report tripped breakers  <sub>2026-09-26 · `7004b81c`</sub>
- **Fix** · `mqtt` — Size the status buffer for real field maxima  <sub>2026-09-26 · `383339ec`</sub>
- **Fix** · `mqtt` — Omit SNR/RSSI instead of publishing placeholder values  <sub>2026-09-26 · `a91009e3`</sub>
- **New** · `observer` — Add dev-preview observer envs for 11 more ESP32-S3 boards  <sub>2026-09-26 · `33f1b109`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-09-26 · `6baffa75`</sub>
- **Fix** · `webconfig` — Publish the board probe safely and test the gap  <sub>2026-09-19 · `2c057b0f`</sub>
- **New** · `webconfig` — Let the portal discover board-specific CLI commands  <sub>2026-09-19 · `3d2d0b5d`</sub>
- **CI** · `observer` — Prune stale manifests and verify the production OTA channel  <sub>2026-09-19 · `4dca3688`</sub>
- **Build** · `mqtt` — Make the preset table byte-identical across channels  <sub>2026-09-19 · `1bfbbf4b`</sub>
- **Fix** · `network` — Rebuild the DHCP hostname when the node is renamed  <sub>2026-09-19 · `da6406e9`</sub>
- **Fix** · `network` — Keep the DNS snapshot typed and on the lwIP thread  <sub>2026-09-19 · `c7818623`</sub>
- **Fix** · `network` — Bound link transitions and restore each medium's DNS  <sub>2026-09-19 · `6e7f3cdb`</sub>
- **Fix** · `mqtt` — Gate room-server OTA on an unproven stop; reap late acks  <sub>2026-09-19 · `16562621`</sub>
- **Fix** · `mqtt` — An explicit bridge stop cancels a pending late-ack resume  <sub>2026-09-19 · `d180f097`</sub>
- **Fix** · `mqtt` — Record the renewed token as applied after a successful bounce  <sub>2026-09-19 · `f72bdbad`</sub>
- **Fix** · `mqtt` — Resume after a late stop ack; bound the hourly NTP refresh  <sub>2026-09-19 · `f50a6a39`</sub>
- **Fix** · `wifi` — Keep the legacy power-save default off; store explicit min as 3  <sub>2026-09-19 · `946d6c4f`</sub>
- **Fix** · `webconfig` — Read the LAN address after pinning the route  <sub>2026-09-19 · `3c399087`</sub>
- **Fix** · `webconfig` — Persist the admin password before completing Ethernet onboarding  <sub>2026-09-19 · `eb39ca59`</sub>
- **Fix** · `network` — Cap the per-slot transition disconnect wait at 2 s  <sub>2026-09-19 · `de19fccf`</sub>
- **Fix** · `network` — Bound link-transition teardown and gate Ethernet restarts  <sub>2026-09-19 · `7aed5907`</sub>
- **New** · `thinknode-m7` — Make the MQTT observer envs Ethernet-preferred  <sub>2026-09-19 · `62ad163f`</sub>
- **Fix** · `network` — Pre-merge review fixes  <sub>2026-09-19 · `4c683b13`</sub>
- **New** — Restore WiFi flags dropped from ThinkNode M7 companion wifi env in upstream merge  <sub>2026-09-19 · `f83a789a`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-09-17 · `d42c4249`</sub>
- **Fix** · `mqtt` — Stop accepting time from lwIP SNTP, which validates nothing here (F07)  <sub>2026-09-09 · `4cf0038a`</sub>
- **Fix** · `mqtt` — Close the review's P1 and P2 findings on the F01/F04/F06 work  <sub>2026-09-09 · `b4daf8ca`</sub>
- **Fix** · `mqtt` — Write every owned field on every apply; recreate only where needed (F02)  <sub>2026-09-09 · `7c2e78b9`</sub>
- **Fix** · `mqtt` — Decide slot teardown by SDK lifecycle state, not connectivity (F04)  <sub>2026-09-09 · `a1a8c194`</sub>
- **Fix** · `mqtt` — Typed results for client operations, and stop advancing state on failure (F06)  <sub>2026-09-09 · `abe838bf`</sub>
- **Fix** · `mqtt` — Size every client's buffers for a JWT CONNECT (F03)  <sub>2026-09-09 · `ca986d40`</sub>
- **New** · `mqtt` — Effective-config value type and the recreate decision (F02/F03)  <sub>2026-09-09 · `0a78712e`</sub>
- **Fix** · `mqtt` — Release nothing after a stop the MQTT task never acknowledged (F01)  <sub>2026-09-09 · `2d4490bc`</sub>
- **New** · `mqtt` — Log the Wi-Fi power-save mode read back from the SDK  <sub>2026-09-09 · `d52192f7`</sub>
- **Fix** · `mqtt` — Validate NTP replies before trusting them  <sub>2026-09-09 · `4c7b6450`</sub>
- **Fix** · `mqtt` — Honour `mqtt.status off` for the on-connect status message  <sub>2026-09-09 · `a728d754`</sub>
- **Fix** · `mqtt` — Label SDK errors from named constants; report broker refusals  <sub>2026-09-09 · `5ce284f0`</sub>
- **Fix** · `wifi` — One power-save mapping for CLI, startup and reconnect  <sub>2026-09-09 · `dfdcc25b`</sub>
- **Fix** · `dispatcher` — Pick radio-watchdog activity by age, not largest timestamp  <sub>2026-09-09 · `d8ffae32`</sub>
- **New** · `station-g3` — Add second RF slot (r2) build targets  <sub>2026-09-05 · `d8d72b78`</sub>
- **Fix** — Fix T-Beam 1W fan races and remove PWM controls  <sub>2026-09-04 · `6c1f4c09`</sub>
- **New** — Add T-Beam 1W thermal fan control  <sub>2026-09-04 · `8fd68931`</sub>
- **Fix** · `network` — Harden Ethernet-preferred lifecycle  <sub>2026-09-04 · `9b739a9b`</sub>
- **Fix** · `network` — Harden automatic link transitions  <sub>2026-09-03 · `50543c9b`</sub>
- **Fix** · `network` — Set ethernet hostname before startup  <sub>2026-09-03 · `2c214063`</sub>
- **New** · `network` — Implement hostname configuration for automatic interfaces  <sub>2026-09-03 · `17409e56`</sub>
- **New** · `mqtt` — Initialize shared network event runtime for Ethernet  <sub>2026-09-03 · `af2e3d98`</sub>
- **New** · `mqtt` — Add link diagnostics and improve network logging  <sub>2026-09-02 · `cdde4bf6`</sub>
- **New** — Add automatic network failover  <sub>2026-09-01 · `50e2b2ac`</sub>
- **New** — Abstract MQTT network transport  <sub>2026-09-01 · `3975bc0b`</sub>
- **New** · `mqtt` — Add bsmesh broker preset  <sub>2026-09-10 · `4226649e`</sub>

### August 2026

- **New** · `rak3401` — Report onboard SX1262 sleep state via BUSY  <sub>2026-08-17 · `51cbab53`</sub>
- **New** · `rak3401` — Cold-sleep RAK4631 onboard SX1262 on RAK13302 builds  <sub>2026-08-17 · `61ae0920`</sub>
- **New** · `mqtt` — Report slot connection health so an outage is visible  <sub>2026-08-08 · `f7ed2f17`</sub>
- **Docs** — Document display.timeout and display.flip  <sub>2026-08-28 · `7ea615da`</sub>
- **Change** · `display` — Log the persisted display.flip state at boot  <sub>2026-08-28 · `445eaf83`</sub>
- **Fix** · `display` — Default the R8 portrait panels to DISPLAY_ROTATION=0  <sub>2026-08-28 · `06656d43`</sub>
- **Fix** · `display` — Make the USER button click immediate, 3 s hold to power off  <sub>2026-08-28 · `3e7e0322`</sub>
- **Fix** · `display` — Harden CHSC6X polling and long-gap activity accounting  <sub>2026-08-28 · `018d6806`</sub>
- **New** · `display` — Add runtime display.flip for panel orientation  <sub>2026-08-28 · `f3c81b55`</sub>
- **Fix** · `display` — Correct R8 touch decode, display wake and power-off  <sub>2026-08-28 · `86c4849e`</sub>
- **New** · `display` — Add R8 observer TFT dashboard, touch toggle and display.timeout  <sub>2026-08-28 · `fcd92e98`</sub>
- **New** · `display` — Add R8 portrait observer layouts  <sub>2026-08-28 · `fc361ca9`</sub>
- **Fix** · `boards` — Update Heltec V4 R8 TFT LEDA control to active HIGH  <sub>2026-08-28 · `85fd9b09`</sub>
- **Fix** · `boards` — Initialize Heltec V4 R8 TFT  <sub>2026-08-23 · `4a58d807`</sub>
- **Fix** · `boards` — Reset Heltec V4 R8 TFT on GPIO 21  <sub>2026-08-23 · `c5d987df`</sub>
- **New** — Add Heltec V4 R8 FEM LNA controls  <sub>2026-08-20 · `0cc6fdfe`</sub>
- **Fix** · `examples` — Add MQTT teardown delay before OTA allocation  <sub>2026-08-20 · `8fc07332`</sub>
- **New** · `alert` — Add WiFi fault policy host tests  <sub>2026-08-20 · `0a3b50bc`</sub>
- **Fix** · `mqtt` — Preserve WiFi outage state for alerts  <sub>2026-08-20 · `3666cb6d`</sub>
- **Fix** · `mqtt` — Stop a wedged client before deleting it on the dirty-stop path  <sub>2026-08-19 · `3c7eb13d`</sub>
- **Fix** · `mqtt` — Clear a slot that preferences say is disabled on bridge start  <sub>2026-08-19 · `a00bad2a`</sub>
- **Fix** · `mqtt` — Render the mbedtls diagnostic magnitude correctly  <sub>2026-08-18 · `a0aec91c`</sub>
- **New** · `mqtt` — Add ntxmesh broker preset  <sub>2026-08-18 · `73480d50`</sub>
- **Fix** · `sensors` — Probe BMP/BME at both 0x76 and 0x77  <sub>2026-08-17 · `44beeab0`</sub>
- **Fix** · `sensors` — Claim an I2C address after a successful init  <sub>2026-08-17 · `1fe78ef9`</sub>
- **Fix** · `sensors` — Probe BMP/BME at both 0x76 and 0x77  <sub>2026-08-17 · `2a6eabe1`</sub>
- **Fix** · `sensors` — Claim an I2C address after a successful init  <sub>2026-08-17 · `2b0ed000`</sub>
- **Fix** · `mqtt` — Align JWT reuse with renewal buffer  <sub>2026-08-17 · `4bdbe33a`</sub>
- **Fix** · `mqtt` — Report an undeletable rejected /mqtt.json temp as unresolved  <sub>2026-08-15 · `28877f30`</sub>
- **Fix** · `mqtt` — Keep an unclassifiable /mqtt.json candidate across boots  <sub>2026-08-15 · `dad6d39c`</sub>
- **Fix** · `mqtt` — Undo a failed /mqtt.json publish instead of claiming a rollback  <sub>2026-08-15 · `cba8074b`</sub>
- **Fix** · `mqtt` — Do not send an NTP request to a name that failed to resolve  <sub>2026-08-14 · `9597d9ca`</sub>
- **Fix** · `mqtt` — Consult the RTC when libc cannot vouch for the fallback clock  <sub>2026-08-14 · `436bb65a`</sub>
- **Fix** · `mqtt` — Clear the stale SNTP status before starting the new request  <sub>2026-08-14 · `ee2f866b`</sub>
- **Fix** · `mqtt` — Keep the usable-clock fallback the SNTP strictness removed  <sub>2026-08-14 · `1a01344e`</sub>
- **Fix** · `mqtt` — Defer the stale-token reconnect when the mint fails  <sub>2026-08-14 · `0d12ec7d`</sub>
- **Fix** · `mqtt` — Make the accepted NTP epoch authoritative before any JWT work  <sub>2026-08-14 · `168d4a0a`</sub>
- **Fix** · `mqtt` — Require real SNTP completion before crediting a fallback server  <sub>2026-08-14 · `b1ceaf01`</sub>
- **Build** · `tls` — Bind the reduced-TLS archives to the framework they were built against  <sub>2026-08-14 · `74a3df32`</sub>
- **Fix** · `mqtt` — Reconnect the NTP-corrected slot instead of no-opping on a live client  <sub>2026-08-14 · `21737949`</sub>
- **Fix** · `mqtt` — Log a failed client start instead of reporting success  <sub>2026-08-14 · `f64852e2`</sub>
- **Fix** · `mqtt` — Route both reconnect ladders through the stopped-client guard  <sub>2026-08-14 · `6ffadd6e`</sub>
- **Fix** · `mqtt` — Reuse a still-valid JWT on ordinary reconnects  <sub>2026-08-12 · `c0c823b6`</sub>
- **Docs** · `mqtt` — Correct what the WS buffer padding actually fixes  <sub>2026-08-11 · `88c824c1`</sub>
- **Fix** · `mqtt` — Stop bouncing a live waev session to renew its token  <sub>2026-08-11 · `f4ba55be`</sub>
- **Fix** · `mqtt` — Address review — stopped clients, late allocation, fail-open map check  <sub>2026-08-10 · `daec2e4e`</sub>
- **Build** · `mqtt` — Make the reduced-TLS mbedTLS archives shippable, opt-in and verified  <sub>2026-08-10 · `82755129`</sub>
- **Fix** · `mqtt` — Allocate the neighbors JSON buffer on first use, not at bridge start  <sub>2026-08-10 · `8ee21d2c`</sub>
- **Fix** · `mqtt` — Renew JWT credentials without stopping the esp-mqtt client  <sub>2026-08-05 · `4c90db21`</sub>
- **New** · `mqtt` — Persist observer preferences as JSON  <sub>2026-08-09 · `75f3e446`</sub>
- **Change** · `native` — Declare stdlib in the Arduino mock so ConfigSerializer builds  <sub>2026-08-14 · `40635a53`</sub>
- **Docs** — Refresh firmware-notes.html for v1.17.1  <sub>2026-08-14 · `d489159c`</sub>
- **New** · `mqtt` — Persist observer preferences as JSON  <sub>2026-08-09 · `da204b8f`</sub>
- **New** · `mqtt` — Add ntxmesh broker preset  <sub>2026-08-18 · `8998409f`</sub>
- **Docs** — Refresh firmware-notes.html for v1.17.1  <sub>2026-08-14 · `f110a0b1`</sub>
- **CI** — Bump observer channel base version to v1.17.1  <sub>2026-08-14 · `47c80fec`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev (v1.17.1)  <sub>2026-08-14 · `6c0ae4d2`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-08-12 · `ced0eb37`</sub>
- **Docs** · `mqtt` — Record the non-PSRAM TLS footprint investigation  <sub>2026-08-06 · `c5bf3e99`</sub>
- **Fix** · `observer` — Recover T-Beam Supreme display startup  <sub>2026-08-10 · `28dd599f`</sub>
- **New** · `companion_radio` — Add external FEM gain preferences for RX and TX for companions  <sub>2026-08-10 · `e2aa7b98`</sub>
- **Fix** · `observer` — Leave AGC reset user-configurable  <sub>2026-08-09 · `82040049`</sub>
- **Fix** · `station-g3` — Expose FEM gain preferences  <sub>2026-08-06 · `23066573`</sub>
- **Fix** · `mqtt` — Reject invalid path encodings before serializing  <sub>2026-08-04 · `8d1a0eb3`</sub>
- **Fix** · `mqtt` — Scan every slot for a stale JWT after a clock correction  <sub>2026-08-04 · `dbdf2d73`</sub>
- **Fix** · `mqtt` — Measure the setup-retry interval from the failure  <sub>2026-08-04 · `53bae568`</sub>
- **Fix** · `mqtt` — Let a retried setup consume the reconnect allowance  <sub>2026-08-04 · `6be84eb4`</sub>
- **Fix** · `mqtt` — Address review of the demand-driven slot work  <sub>2026-08-04 · `e242cc6f`</sub>
- **Performance** · `mqtt` — Keep slot JWT tokens in PSRAM where available  <sub>2026-08-04 · `b93b6b15`</sub>
- **Performance** · `mqtt` — Allocate slot JWT token buffers on demand  <sub>2026-08-04 · `9141ad85`</sub>
- **Performance** · `mqtt` — Allocate slot clients on demand  <sub>2026-08-04 · `c833da10`</sub>
- **Performance** · `mqtt` — Tranche 1 memory reductions in the bridge  <sub>2026-08-03 · `c28548ae`</sub>
- **Fix** · `observer` — Recover T-Beam Supreme display startup  <sub>2026-08-10 · `1f79e91c`</sub>
- **CI** — Bump observer channel base version to v1.17.0  <sub>2026-08-09 · `8f12b89d`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev (v1.17.0)  <sub>2026-08-09 · `f9968ac1`</sub>
- **CI** — Sync the portal page to the flasher site for /webconfig  <sub>2026-08-08 · `339bffa9`</sub>
- **Fix** · `webconfig` — Define the in-class constants out of line  <sub>2026-08-08 · `6cfdc61b`</sub>
- **Change** — Untrack the .wt-station-g3-prod worktree  <sub>2026-08-08 · `9988cb60`</sub>
- **Fix** · `webconfig` — Pass the build date from the room server too  <sub>2026-08-08 · `4bcbcd8c`</sub>
- **New** · `mqtt` — Add idahomesh broker preset  <sub>2026-08-08 · `da37b6eb`</sub>
- **Fix** · `webconfig` — Stop the CLI reading secrets, and enforce the setup password  <sub>2026-08-08 · `8abe26ba`</sub>
- **New** · `webconfig` — Trim the displayed version to base, build and channel  <sub>2026-08-08 · `20826dcc`</sub>
- **New** · `webconfig` — Print the full firmware version and name the channel  <sub>2026-08-08 · `cac91c91`</sub>
- **Fix** · `webconfig` — Tighten CLI failure detection, reboot deferral and refusals  <sub>2026-08-08 · `c831e599`</sub>
- **Change** · `variants` — Drop the dead MAX_MQTT_BROKERS build flag  <sub>2026-08-08 · `75d4656e`</sub>
- **Fix** · `webconfig` — Correct reply classification and the missing MyMesh commands  <sub>2026-08-08 · `d532e4ea`</sub>
- **New** · `webconfig` — Implement /api/cli on the device  <sub>2026-08-07 · `d7109c18`</sub>
- **Fix** · `webconfig` — Report a missing endpoint honestly  <sub>2026-08-07 · `33d8766d`</sub>
- **Fix** · `webconfig` — Make the mock answer the whole CLI surface  <sub>2026-08-07 · `b72b02f5`</sub>
- **Internal** · `webconfig` — Drop the fake shell prompt from the terminal header  <sub>2026-08-07 · `105d7147`</sub>
- **New** · `webconfig` — Offer the console as a way out of guided setup  <sub>2026-08-07 · `d90f657c`</sub>
- **Build** · `webconfig` — Strip comments before embedding the portal page  <sub>2026-08-07 · `8cbc5520`</sub>
- **New** · `webconfig` — Add a terminal CLI tab to the portal  <sub>2026-08-07 · `d148d0c6`</sub>
- **Docs** · `mqtt` — Add okimesh to broker presets table  <sub>2026-08-07 · `6961492f`</sub>
- **New** · `mqtt` — Add gomesh to broker presets table  <sub>2026-08-07 · `3b11540e`</sub>
- **Docs** · `mqtt` — Add atvirastinklas to broker presets table  <sub>2026-08-07 · `aad3b09c`</sub>
- **New** · `variants` — Add I2C sensor pins to Heltec/RAK3112 observers  <sub>2026-08-07 · `b27b475d`</sub>
- **Fix** · `boards` — Restore Station G2 GPS UART pin mapping  <sub>2026-08-06 · `f156c0bd`</sub>
- **New** · `mqtt` — Increase built-in MQTT preset count to 31  <sub>2026-08-05 · `73faa30c`</sub>
- **Docs** · `handoff` — Record the 2026-08-03 upstream merge  <sub>2026-08-03 · `0bfc281a`</sub>
- **Fix** · `build` — Restore nRF52 builds broken by observer-only dependencies  <sub>2026-08-03 · `45379ad7`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-08-03 · `126a2564`</sub>
- **Docs** · `handoff` — Scope the neighbors pool bug to the dev channel  <sub>2026-08-03 · `716f54d4`</sub>
- **Docs** · `handoff` — Record non-PSRAM neighbors hardware verification  <sub>2026-08-03 · `46ee60da`</sub>
- **New** · `mqtt-neighbors` — Support non-PSRAM observer boards  <sub>2026-08-03 · `a3a0a94d`</sub>
- **Fix** · `mqtt-neighbors` — Budget the JSON pool separately from the publish buffer  <sub>2026-08-03 · `34037f20`</sub>
- **Fix** · `station-g3` — Enable online OTA for observer builds  <sub>2026-08-08 · `5000391c`</sub>
- **Docs** · `mqtt` — Add okimesh broker presets to the documentation  <sub>2026-08-07 · `482d7432`</sub>
- **New** · `mqtt` — Add gomesh to broker presets table  <sub>2026-08-07 · `73507bf5`</sub>
- **Docs** · `mqtt` — Add atvirastinklas to broker presets table  <sub>2026-08-07 · `e2405430`</sub>
- **New** · `variants` — Add I2C sensor support for Heltec and RAK3112  <sub>2026-08-07 · `4fab9099`</sub>
- **New** · `mqtt` — Increase built-in MQTT preset count to 31  <sub>2026-08-05 · `b8585bdc`</sub>

### July 2026

- **New** · `thinknode-m7` — Add repeater and room server observer variants  <sub>2026-07-31 · `37444be7`</sub>
- **Fix** · `mqtt-neighbors` — Report unusable heard ages as null  <sub>2026-07-31 · `5828a3c5`</sub>
- **Fix** · `xiao_s3_wio` — Restore environment sensor support  <sub>2026-07-30 · `d8fd3def`</sub>
- **Change** · `scripts` — Remove compiled Python cache file for webconfig_mock_server  <sub>2026-07-30 · `d502bbaf`</sub>
- **New** · `station-g3` — Add repeater and room server observer variants  <sub>2026-07-30 · `fe3b5f8a`</sub>
- **Change** · `.gitignore` — Ignore Python cache files in scripts directory  <sub>2026-07-30 · `69ec2866`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-07-30 · `612c5213`</sub>
- **Docs** — Trim MQTT guide redundancy and split out internals  <sub>2026-07-30 · `dd7d1349`</sub>
- **New** · `mqtt` — Publish all message types except raw to MeshRank  <sub>2026-07-29 · `616fe96d`</sub>
- **New** · `mqtt` — Add default_scope to neighbor discovery JSON handling  <sub>2026-07-29 · `8b16af38`</sub>
- **New** · `mqtt` — Implement downgrade contract for MQTT preferences  <sub>2026-07-28 · `ecbb5005`</sub>
- **New** · `mqtt` — Enhance packet filter functionality with named types  <sub>2026-07-27 · `52bd2719`</sub>
- **New** · `mqtt` — Add per-slot packet filters for MQTT slots  <sub>2026-07-27 · `e00b29b4`</sub>
- **New** · `mqtt` — Enhance neighbor discovery JSON handling  <sub>2026-07-26 · `3c5b25c2`</sub>
- **New** · `mqtt` — Enhance neighbor discovery with request management  <sub>2026-07-26 · `aba571ed`</sub>
- **Change** — Ignore throwaway build worktrees  <sub>2026-07-24 · `0c86e0dc`</sub>
- **CI** — Give the beta channel its own concurrency group  <sub>2026-07-24 · `c6918643`</sub>
- **Fix** · `mqtt` — Update eastidahomesh broker preset  <sub>2026-07-24 · `cfff9d5c`</sub>
- **Change** — Build.sh: put the published build number in observer asset filenames  <sub>2026-07-22 · `41cc36b7`</sub>
- **New** · `webconfig` — Manage the admin password from the portal  <sub>2026-07-21 · `675bc6b5`</sub>
- **Fix** · `ota` — Require clean MQTT stop before flashing  <sub>2026-07-21 · `36272384`</sub>
- **Fix** · `mqtt` — Make preference saves power-loss recoverable  <sub>2026-07-21 · `5bf6d3a0`</sub>
- **Fix** · `room_server` — Support RX boosted gain  <sub>2026-07-21 · `a71cc238`</sub>
- **Change** · `platformio` — Exclude MQTT-specific helper files from build  <sub>2026-07-21 · `2a77bec5`</sub>
- **New** · `mqtt` — Add SNMP support for radio diagnostics and stats  <sub>2026-07-21 · `fbe608d6`</sub>
- **New** · `mqtt` — Implement deferred OTA update scheduling in MyMesh  <sub>2026-07-21 · `bd58d8af`</sub>
- **CI** · `mqtt` — Add preset name-parity check across channels  <sub>2026-07-21 · `8cec341d`</sub>
- **New** · `mqtt` — Add new MQTT preset for meshtexas connection  <sub>2026-07-21 · `0c43fd58`</sub>
- **New** · `mqtt` — Include outbox drop statistics in MQTT stats reply  <sub>2026-07-21 · `7daccd9e`</sub>
- **New** · `mqtt` — Mask sensitive information in CLI responses  <sub>2026-07-20 · `602077b1`</sub>
- **New** · `alerts` — Enhance alert test command response for clarity  <sub>2026-07-20 · `7b68371a`</sub>
- **New** · `mqtt` — Implement slot activation classification for MQTT connections  <sub>2026-07-20 · `f25492c7`</sub>
- **Internal** · `mqtt` — Reorder timezone command handling for clarity  <sub>2026-07-20 · `d7229686`</sub>
- **Internal** · `mqtt` — Improve command handling and memory pressure management  <sub>2026-07-20 · `2d55b95e`</sub>
- **Fix** · `mqtt` — Remove unused time conversion calls in syncTimeWithNTP  <sub>2026-07-20 · `1b843111`</sub>
- **Fix** · `mqtt` — Ensure valid hex string output in bytesToHex and packetToHex  <sub>2026-07-20 · `9609ae39`</sub>
- **New** · `mqtt` — Add pending status publish handling for MQTT slots  <sub>2026-07-20 · `c2b157dd`</sub>
- **Internal** · `mqtt` — Optimize MQTT status and diagnostic reply formatting  <sub>2026-07-20 · `fed56111`</sub>
- **New** · `docs` — Update CLI commands for OTA firmware update options  <sub>2026-07-20 · `2019a8c0`</sub>
- **New** · `mqtt` — Implement neighbor discovery and management in MyMesh  <sub>2026-07-20 · `85c0e1de`</sub>
- **Fix** · `mqtt` — Handle SPIFFS rename conflict in MQTTPrefsFileStore  <sub>2026-07-20 · `328ed747`</sub>
- **New** · `mqtt` — Add mesh-chaun14 and wcmesh presets  <sub>2026-07-19 · `ebca9bdd`</sub>
- **New** · `mqtt` — Implement custom JSON document allocator for neighbors  <sub>2026-07-19 · `634d98c2`</sub>
- **Docs** · `mqtt` — Document the neighbors feature  <sub>2026-07-19 · `0ae6aa4d`</sub>
- **New** · `webconfig` — Expose mqtt.neighbors controls in the web portal  <sub>2026-07-19 · `d6f8a871`</sub>
- **New** · `mqtt` — Add mqtt.neighbors CLI get/set (PSRAM-gated)  <sub>2026-07-19 · `69119815`</sub>
- **New** · `mqtt` — Add neighbor-scope discovery + periodic publish to MyMesh  <sub>2026-07-19 · `34a82201`</sub>
- **New** · `mqtt` — Add neighbors publish path to MQTTBridge  <sub>2026-07-19 · `de320bc4`</sub>
- **New** · `mqtt` — Add neighbors JSON payload builder (host-tested)  <sub>2026-07-19 · `e36aee04`</sub>
- **New** · `mqtt` — Add neighbors prefs fields (flex-compatible v1 layout)  <sub>2026-07-19 · `8d7a47ab`</sub>
- **Build** — Add FILENAME_CHANNEL_TAG; dev channel tags asset filenames with -dev  <sub>2026-07-19 · `f5090667`</sub>
- **CI** · `beta` — Stop deriving config-beta.json; sync release notes to the release body  <sub>2026-07-19 · `a2a7ccee`</sub>
- **Docs** — Follow the flex -> observer-firmware branch rename  <sub>2026-07-19 · `7161fe95`</sub>
- **CI** · `beta` — Source slim manifests from build output  <sub>2026-07-19 · `48799d53`</sub>
- **Fix** · `repeater` — Restore node name at top of home screen  <sub>2026-07-19 · `76a3300c`</sub>
- **CI** · `beta` — Retry GitHub API calls in the publish step  <sub>2026-07-19 · `9fc90ee0`</sub>
- **Fix** — Resolve remaining upstream-merge build breaks; park oversize TLora  <sub>2026-07-19 · `f79d22c8`</sub>
- **Fix** — Remove duplicate declarations left by the upstream merge  <sub>2026-07-19 · `25bfac0e`</sub>
- **Fix** · `prefs` — Stop spurious VFS error on every prefs save  <sub>2026-07-19 · `4ff118ce`</sub>
- **CI** · `beta` — Drop self-referencing env redeclarations  <sub>2026-07-19 · `f1390afa`</sub>
- **CI** · `beta` — Trigger on push to observer-firmware-dev  <sub>2026-07-19 · `8daa8609`</sub>
- **Docs** — Rename branch to observer-firmware-dev; document release channels  <sub>2026-07-19 · `5f027f1a`</sub>
- **CI** · `beta` — Tag version as beta-dev and publish config-beta.json  <sub>2026-07-19 · `c51e7ea4`</sub>
- **CI** — Add beta release channel workflow  <sub>2026-07-19 · `5094ece3`</sub>
- **Build** — Make OTA_MANIFEST_BASE a build.sh-injected release channel  <sub>2026-07-19 · `36831271`</sub>
- **Docs** — Re-baseline handoff after WebConfigBatch wiring and upstream merge  <sub>2026-07-19 · `38066a56`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev (v1.16.0)  <sub>2026-07-19 · `15e3400a`</sub>
- **Internal** · `webconfig` — Wire WebConfigBatch spec into WebConfigServer (Phase 6)  <sub>2026-07-19 · `cece565e`</sub>
- **Change** — Gitignore worktree build directories  <sub>2026-07-19 · `c67d4022`</sub>
- **Fix** · `mqtt` — Use ASCII hyphens in serial log strings  <sub>2026-07-19 · `4a6fe4e2`</sub>
- **New** · `ota` — Broadcast OTA start/fail milestones on the alert channel  <sub>2026-07-19 · `f68a0fb9`</sub>
- **Docs** — Note V4/PSRAM verification of slot-scaled stop timeout  <sub>2026-07-19 · `686a2f24`</sub>
- **Fix** · `mqtt` — Slot-count-aware cooperative-stop timeout  <sub>2026-07-19 · `7767760f`</sub>
- **Docs** — Record Phase 0/7 hardware characterization results  <sub>2026-07-19 · `29a7016e`</sub>
- **Change** · `webconfig` — Pure WebConfigBatch state-machine spec + host tests (Phase 6)  <sub>2026-07-19 · `3c170eb1`</sub>
- **Change** · `mqtt` — Extract + test remaining inline MQTT decision points (Phase 6)  <sub>2026-07-19 · `b0cf29fb`</sub>
- **New** · `mqtt` — Cooperative MQTT shutdown + OTA teardown barrier (Phase 5)  <sub>2026-07-19 · `2e1a1410`</sub>
- **New** · `mqtt` — Add Phase 4 lifecycle ownership + teardown test seams  <sub>2026-07-18 · `9d5bd6f8`</sub>
- **Docs** — Re-baseline stability handoff and add stop-and-ask discipline  <sub>2026-07-18 · `db111449`</sub>
- **Fix** · `mqtt` — Harden /mqtt_prefs migration (atomic durability, tests)  <sub>2026-07-18 · `1be09b9b`</sub>
- **Fix** · `mqtt` — Restore PSRAM buffers after restart  <sub>2026-07-18 · `b5deaf93`</sub>
- **CI** — Add MQTT firmware guardrails  <sub>2026-07-18 · `7b60ee70`</sub>
- **Docs** — Add stability and testability handoff  <sub>2026-07-18 · `30278ac5`</sub>
- **New** · `mqtt` — Refactor message building to use MQTTPayloadBuilder  <sub>2026-07-18 · `26a8a3cb`</sub>
- **New** · `mqtt` — Enhance topic substitution overflow handling  <sub>2026-07-18 · `b7b3b4dc`</sub>
- **New** · `webconfig` — Validate request IDs and improve error handling  <sub>2026-07-18 · `dc44311e`</sub>
- **New** · `docs` — Add local testing instructions for MQTT functionality  <sub>2026-07-18 · `cbbd01b6`</sub>
- **New** · `webconfig` — Improve request handling and server teardown logic  <sub>2026-07-18 · `b7795720`</sub>
- **New** · `webconfig` — Add web configuration portal and MQTT enhancements  <sub>2026-07-18 · `a7c1cc63`</sub>
- **New** · `webconfig` — Enhance web configuration with flood and loop settings  <sub>2026-07-16 · `639c07a4`</sub>
- **New** · `webconfig` — Implement web configuration portal for ESP32  <sub>2026-07-16 · `dfee21a0`</sub>
- **New** · `station-g3` — Add repeater and room server observer variants  <sub>2026-07-30 · `bfc43e94`</sub>
- **Fix** · `xiao_s3_wio` — Restore environment sensor support  <sub>2026-07-30 · `9670035c`</sub>
- **Change** — Add scripts/__pycache__ to .gitignore  <sub>2026-07-30 · `36a931f2`</sub>
- **Docs** — Update links and enhance MQTT implementation guide  <sub>2026-07-30 · `4beb5472`</sub>
- **Change** — Untrack the .build-wt-028a5dca build worktree  <sub>2026-07-24 · `df070833`</sub>
- **CI** — Rebase with --autostash on the flasher push retry  <sub>2026-07-24 · `7ea93a64`</sub>
- **CI** — Stop the docs sync from cancelling the observer firmware build  <sub>2026-07-24 · `5313aa01`</sub>
- **Fix** · `mqtt` — Update eastidahomesh broker preset  <sub>2026-07-24 · `8fc96f68`</sub>
- **Change** — Build.sh: put the published build number in observer asset filenames  <sub>2026-07-22 · `643a1ba4`</sub>
- **New** · `mqtt` — Add SNMP support for radio diagnostics and stats  <sub>2026-07-21 · `d14ec413`</sub>
- **New** · `mqtt` — Implement deferred OTA update scheduling in MyMesh  <sub>2026-07-21 · `76f44d7d`</sub>
- **CI** · `mqtt` — Add preset name-parity check across channels  <sub>2026-07-21 · `333e7869`</sub>
- **New** · `mqtt` — Add max active slots logic for MQTT connections  <sub>2026-07-20 · `20b5b2e9`</sub>
- **New** · `docs` — Update CLI commands for OTA firmware update options  <sub>2026-07-20 · `ed674fdf`</sub>
- **New** · `mqtt` — Implement neighbor discovery and management features  <sub>2026-07-20 · `59ca834f`</sub>
- **New** · `mqtt` — Add mesh-chaun14 and wcmesh presets  <sub>2026-07-19 · `5cb3fc18`</sub>
- **CI** — Stop rewriting flasher config.json; sync release notes to the release body  <sub>2026-07-19 · `26db31f6`</sub>
- **CI** — Drop retired mqtt-bridge-implementation-flex trigger name  <sub>2026-07-19 · `80b4e405`</sub>
- **CI** — Source slim manifests from build output; accept observer-firmware branch name  <sub>2026-07-19 · `e06bd756`</sub>
- **New** · `mqtt` — Add meshtexas preset for MQTT connections  <sub>2026-07-18 · `90467ddd`</sub>
- **Fix** · `rak3112` — Use DIO flash mode with OPI PSRAM to fix boot loop  <sub>2026-07-18 · `43bba0d3`</sub>
- **New** · `boards` — Update RAK3112 platformio.ini for PSRAM support  <sub>2026-07-18 · `cf1a8107`</sub>
- **Fix** · `mqtt` — Honor preset retain policy for status publishes  <sub>2026-07-17 · `028a5dca`</sub>
- **New** · `mqtt` — Send all message types to MeshRank and harden neighbors flow  <sub>2026-07-17 · `b3bd5ecd`</sub>
- **New** · `mqtt` — Enhance periodic neighbors publishing with refresh logic  <sub>2026-07-16 · `df13d181`</sub>
- **Fix** · `mqtt` — Update neighbors interval range in documentation and code  <sub>2026-07-16 · `1454e4ca`</sub>
- **New** · `boards` — Add Heltec tracker MQTT observer builds  <sub>2026-07-11 · `d7a7e1b6`</sub>
- **Change** · `mqtt` — Silence periodic stats log for production; add get mqtt.stats CLI  <sub>2026-07-11 · `1eaa680e`</sub>
- **Fix** · `mqtt` — Publish QoS0 synchronously to bypass ~1 msg/s outbox drain  <sub>2026-07-11 · `53c39dc2`</sub>
- **Fix** · `mqtt` — Bound esp-mqtt outbox for QoS0 publishes  <sub>2026-07-11 · `b7c14592`</sub>
- **Change** · `mqtt` — Remove IPv6 dual-stack support — measured heap exhaustion  <sub>2026-07-10 · `ba1dbefb`</sub>
- **Fix** · `mqtt` — Scale JWT renewal buffer with token lifetime  <sub>2026-07-10 · `eca1f2c0`</sub>
- **Fix** · `mqtt` — Gate reconnect-backoff reset on 2 min of connection stability A CONNACK alone reset the backoff ladder, so a flapping broker (accepts the…  <sub>2026-07-10 · `c119ad2a`</sub>
- **Fix** · `esp32` — Stop IDF 4.4 ws-transport heap overflow crashing bridge teardown  <sub>2026-07-10 · `cd6ad233`</sub>
- **Fix** · `mqtt` — Raise QoS1 retransmit timeout to stop duplicate /status storms  <sub>2026-07-10 · `4cff7969`</sub>
- **Docs** · `radio` — Record on-device validation results for duty-cycle restore  <sub>2026-07-09 · `258ca46c`</sub>
- **Fix** · `mqtt` — Keep throttled nodes administrable — priority-aware shed + stale expiry  <sub>2026-07-09 · `847be34e`</sub>
- **Fix** · `mqtt` — Shed retransmissions, not capture, when duty cycle starves the pool  <sub>2026-07-09 · `1c9c6292`</sub>
- **Fix** · `radio` — Drop companion FEM wiring; wire t096 + tracker_v2 FEM overrides  <sub>2026-07-09 · `b2e79d47`</sub>
- **Fix** · `radio` — Match upstream performChannelScan signature; name /com_prefs tail size  <sub>2026-07-09 · `4b7a3122`</sub>
- **Fix** · `mqtt` — Hold newer-version /mqtt_prefs across saves + pin frozen layouts  <sub>2026-07-09 · `c3b8633a`</sub>
- **New** · `radio` — Drive LoRa FEM RX gain from radio_fem_rxgain (heltec_v4)  <sub>2026-07-09 · `e905451d`</sub>
- **New** · `radio` — Restore CAD support + radio_fem_rxgain persistence (upstream parity)  <sub>2026-07-09 · `df90673d`</sub>
- **Fix** · `radio` — Restore upstream token-bucket duty-cycle enforcement  <sub>2026-07-09 · `7076ff5b`</sub>
- **Internal** · `mqtt` — Version the /mqtt_prefs file format and drop vestigial fields  <sub>2026-07-09 · `58b9cb66`</sub>
- **Docs** · `mqtt` — Split code-internal notes into MQTT_INTERNALS.md  <sub>2026-07-08 · `3d80c092`</sub>
- **Fix** · `mqtt` — Migrate observer settings from legacy /com_prefs on upgrade  <sub>2026-07-08 · `55110ffa`</sub>
- **New** · `mqtt` — Clarify custom endpoint requirements in code and documentation  <sub>2026-07-06 · `7e0ffdbe`</sub>

### June 2026

- **New** — Add MQTT neighbors functionality for PSRAM builds  <sub>2026-06-07 · `6b3c543c`</sub>
- **New** · `mqtt` — Add dual-stack IPv4/IPv6 support to MQTT bridge  <sub>2026-06-22 · `cdcef6e1`</sub>
- **Internal** · `mqtt` — Migrate observer settings to MQTTPrefs structure  <sub>2026-06-26 · `2eb41bae`</sub>
- **Internal** · `cli` — Move observer command handling to CommonCLI_Observer.cpp  <sub>2026-06-25 · `9535f243`</sub>
- **Fix** · `mqtt` — Enhance error handling for connection refusals  <sub>2026-06-25 · `706d1c7e`</sub>
- **New** · `mqtt` — Add ipnt.uk preset to MQTT presets  <sub>2026-06-24 · `c39ab639`</sub>
- **Performance** · `mqtt` — Remove dead code and optimize hex conversion  <sub>2026-06-24 · `b458ac42`</sub>
- **New** · `mqtt` — Add NTP server configuration and diagnostics commands  <sub>2026-06-24 · `7416d632`</sub>
- **Fix** · `github-actions` — Exclude .partsig files from release asset uploads  <sub>2026-06-23 · `b5797da4`</sub>
- **New** · `ota` — Add partition-table signature handling for OTA updates  <sub>2026-06-23 · `125ddac1`</sub>
- **Fix** · `ota` — Improve display of version and hash in OTA status messages  <sub>2026-06-23 · `a6851813`</sub>
- **Fix** · `ota` — Enhance manifest fetching logic for OTA updates  <sub>2026-06-23 · `5acfdd73`</sub>
- **New** · `ota` — Implement build number suffix for firmware versioning  <sub>2026-06-23 · `730eb37d`</sub>
- **New** · `mqtt` — Add meshcore-fi preset to MQTT presets  <sub>2026-06-23 · `addb637b`</sub>
- **New** · `ota` — Implement deferred OTA update scheduling and handling  <sub>2026-06-22 · `c1885fcc`</sub>
- **Fix** · `ota` — Improve OTA update handling for connected WiFi networks  <sub>2026-06-22 · `dec66838`</sub>
- **Fix** · `ota` — Improve streaming JSON parsing in otaFromManifest  <sub>2026-06-22 · `3719ebb9`</sub>
- **New** · `ota` — Add ota check and ota update commands for pull-based updates  <sub>2026-06-22 · `e84c2665`</sub>
- **Fix** · `ota` — Handle HTTP response and empty manifest in otaFromManifest  <sub>2026-06-22 · `b679c0d7`</sub>
- **New** · `ota` — Implement pull-based OTA from manifest for observer builds  <sub>2026-06-21 · `004d308e`</sub>
- **New** · `mqtt` — Add flmesh.us preset to MQTT implementation  <sub>2026-06-22 · `454afec9`</sub>
- **Change** · `github-actions` — Enhance asset pruning logic in release workflow  <sub>2026-06-18 · `8b084d5a`</sub>
- **New** · `mqtt` — Enhance timestamp formatting with microsecond precision  <sub>2026-06-18 · `618c849d`</sub>
- **Change** · `github-actions` — Refine paths-ignore and shallow clone handling in workflow  <sub>2026-06-18 · `50154563`</sub>
- **Change** · `github-actions` — Improve changelog generation and git history fetch  <sub>2026-06-18 · `71b92c83`</sub>
- **New** — AlertReporter integration in MyMesh  <sub>2026-06-17 · `985fda13`</sub>
- **Improvement** — Cumulative packet statistics (`packets_sent` / `packets_received`) added to the status message  <sub>2026-06-16 · `8bf590b1`</sub>
- **Improvement** — Packet path now published as an array of lowercase hex hop tokens  <sub>2026-06-16 · `e80a5ded`</sub>
- **CI** — Sync documentation files to the flasher site from the build workflow  <sub>2026-06-16 · `0844eee1`</sub>
- **CI** — Reworked the GitHub Actions workflow for rolling releases  <sub>2026-06-08 · `8fa38707`</sub>
- **New** — Radio Watchdog feature for the MQTT observer  <sub>2026-06-08 · `002e8d4a`</sub>
- **Improvement** — Firmware build-date format and UTC timestamps (always emit `+00:00`)  <sub>2026-06-06 · `b45373a3`</sub>
- **CI** — Build observer firmwares across 14 shards (up from 4)  <sub>2026-06-06 · `c29ede05`</sub>
- **CI** — Cache PlatformIO toolchains in CI  <sub>2026-06-06 · `6723776f`</sub>
- **CI** — Automated firmware builds via GitHub Actions  <sub>2026-06-06 · `981ed246`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev (brings MeshCore v1.16.0)  <sub>2026-06-06 · `dcc8f826`</sub>

### May 2026

- **New** — NZ Analyzer MQTT preset  <sub>2026-05-25 · `c0c845f5`</sub>
- **Internal** — Region definition helpers; docs refresh  <sub>2026-05-21 · `1296aa77`</sub>
- **Docs** — Clarified WiFi configuration instructions (password optional for open networks)  <sub>2026-05-21 · `38568eb1`</sub>
- **Improvement** — Alert PSK access now restricted by sender timestamp  <sub>2026-05-17 · `f717d673`</sub>
- **Docs** — Trimmed the fault-alert section in the implementation guide  <sub>2026-05-17 · `c41805d0`</sub>
- **Change** — Renamed CLI command `region bulk` → `region def`  <sub>2026-05-16 · `f3c6c348`</sub>
- **Internal** — Timestamp handling in MQTTMessageBuilder  <sub>2026-05-15 · `5a004f37`</sub>
- **New** — T-LoRa V2.1–1.6 observer configurations  <sub>2026-05-13 · `3cde9c10`</sub>
- **Fix** · `mqtt` — Hardened the T-LoRa MQTT observer and trimmed MQTT task stack usage  <sub>2026-05-13 · `daf9ee47`</sub>
- **Internal** — Alert PSK handling is now hex-only  <sub>2026-05-12 · `a8668840`</sub>
- **Improvement** — Alert PSK accepts both base64 and hex  <sub>2026-05-12 · `a865d0a3`</sub>
- **New** · `cli` — Bulk region hierarchy command  <sub>2026-05-12 · `19f95001`</sub>
- **Improvement** — Path hash size included in AlertReporter flood messages  <sub>2026-05-11 · `6a3ed5d4`</sub>
- **New** — T-Beam 1W observer support and partition handling  <sub>2026-05-11 · `fc99d6b3`</sub>
- **Improvement** — Fault alerts gained region-based scoping and banned channels  <sub>2026-05-11 · `16dc49fa`</sub>
- **New** — Fault alerts for WiFi and MQTT disconnections  <sub>2026-05-10 · `80355f32`</sub>
- **New** — ColoradoMesh MQTT preset  <sub>2026-05-10 · `08847342`</sub>
- **New** — MQTT origin handling and a string utility  <sub>2026-05-09 · `b9f478c9`</sub>
- **Improvement** — Repeat status included in the MQTT status message  <sub>2026-05-09 · `303cf8c2`</sub>
- **Internal** — MQTT origin now uses effective-origin logic  <sub>2026-05-09 · `ff031f48`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-05-09 · `b37db668`</sub>
- **New** · `mqtt` — T-LoRa V2.1-1.6 observer environments  <sub>2026-05-02 · `78e1500a`</sub>

### April 2026

- **Fix** · `mqtt` — Corrected ColoradoMesh preset details  <sub>2026-04-30 · `9f8f2d05`</sub>
- **New** · `platformio` — PSRAM support for the TBeam Supreme SX1262 variant  <sub>2026-04-28 · `0b05aede`</sub>
- **New** · `mqtt` — ColoradoMesh preset  <sub>2026-04-28 · `457edf69`</sub>
- **Fix** · `mqtt` — Added missing MQTTBridge error codes  <sub>2026-04-27 · `5a5e5373`</sub>
- **New** · `mqtt` — EastIdahoMesh preset and richer CLI preset listing  <sub>2026-04-25 · `753eb72f`</sub>
- **Fix** · `mqtt` — Removed errant `clearLastWill` from PsychicMqttClient  <sub>2026-04-25 · `32449e62`</sub>
- **Fix** · `mqtt` — Restored `origin` field position in packet messages  <sub>2026-04-25 · `673361b6`</sub>
- **Internal** · `mqtt` — Reorganized packet message structure  <sub>2026-04-25 · `8be27e4e`</sub>
- **Internal** · `mqtt` — Default TX packet settings and documentation  <sub>2026-04-25 · `bfcf0176`</sub>
- **New** · `platformio` — MQTT observer configs for the Heltec V4 expansion kit  <sub>2026-04-24 · `0a4f002f`</sub>
- **New** · `cli` — Radio watchdog command  <sub>2026-04-24 · `7b21be3e`</sub>
- **Internal** · `mqtt` — Standardized MQTT preset formatting  <sub>2026-04-24 · `6211885c`</sub>
- **Internal** · `heltec_tracker_v2` — Aligned FEM with meshcore-dev KCT8103L  <sub>2026-04-24 · `0d280257`</sub>
- **New** · `heltec_tracker_v2` — Restored LoRaFEMControl for GC1109  <sub>2026-04-24 · `255fce7f`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-04-24 · `c1989d6f`</sub>
- **New** · `mqtt` — chimesh and meshat.se presets  <sub>2026-04-24 · `ee4e39bc`</sub>
- **Fix** · `mqtt` — Restored legacy outbox behavior for QoS0 async publishes  <sub>2026-04-23 · `70722a58`</sub>
- **Fix** · `mqtt` — Config marked dirty on setter calls; applied on connect/reconnect  <sub>2026-04-23 · `bb67b04e`</sub>
- **Improvement** · `mqtt` — Better QoS handling and retry logic  <sub>2026-04-23 · `7d0c5bce`</sub>
- **Internal** · `mqtt` — Removed legacy `mqtt.server`/`port`/`username`/`password` CLI  <sub>2026-04-21 · `cfec3a5b`</sub>
- **Fix** · `mqtt` — Legacy CLI aligned with slot prefs; restored `isConfigValid`  <sub>2026-04-21 · `ac2662c5`</sub>
- **Internal** — PsychicMqttClient memory management; fixed-size callback arrays (v0.2.2)  <sub>2026-04-21 · `e9ff1ae0`</sub>
- **Improvement** — MQTTBridge memory management, deferred logging, and QoS on publish  <sub>2026-04-19 · `1ff9437f`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-04-19 · `563d9a7d`</sub>
- **Build** — Disabled MQTT debug config for heltec_v4 builds  <sub>2026-04-17 · `0ed29cb7`</sub>
- **Change** — gitignore generated cert files; meshmapper timeout reset to 0  <sub>2026-04-17 · `ab121708`</sub>
- **Change** — MeshMapper preset update; removed generated cert files  <sub>2026-04-17 · `074ac3e7`</sub>
- **Improvement** — Critical heap monitoring and deferred TLS; hard restart on prolonged low memory  <sub>2026-04-17 · `f4a4fd7c`</sub>
- **Internal** — Inline `StaticJsonDocument` allocations to reduce heap fragmentation  <sub>2026-04-16 · `ab6685a1`</sub>
- **New** — nashmesh preset  <sub>2026-04-14 · `13fbcd91`</sub>
- **Internal** — MQTTMessageBuilder takes an external JsonDocument to cut stack usage  <sub>2026-04-14 · `ff2df2b7`</sub>
- **Internal** — Removed the raw-data mutex in favor of core-specific staging  <sub>2026-04-14 · `0c190dac`</sub>
- **Improvement** — Radio watchdog avoids false alarms in quiet meshes  <sub>2026-04-14 · `961f8293`</sub>
- **New** — Radio diagnostics in MyMesh and CommonCLI  <sub>2026-04-10 · `7e4f75c9`</sub>
- **Improvement** — Internal heap stats in status messages  <sub>2026-04-06 · `74e45a79`</sub>
- **New** — TennMesh preset (fixed username/password auth)  <sub>2026-04-05 · `3b46e9ee`</sub>
- **Docs** — Single `set radio` command in the guide  <sub>2026-04-04 · `1c524a93`</sub>
- **Internal** — RX/TX packet logging controlled by MQTT settings (`mqtt_rx_enabled` pref)  <sub>2026-04-04 · `47b632aa`</sub>
- **Improvement** — Runtime-configurable MQTT slot limits based on PSRAM  <sub>2026-04-04 · `258a0d72`</sub>
- **Improvement** — Disconnect count/time diagnostics; per-variant WiFi TX power  <sub>2026-04-02 · `f0962eff`</sub>

### March 2026

- **Improvement** — Pre-allocated status JSON buffer in PSRAM; non-blocking NTP refresh  <sub>2026-03-31 · `cf4ec3f6`</sub>
- **New** — WiFi disconnect diagnostics  <sub>2026-03-31 · `0e82271e`</sub>
- **Fix** — Audience command parsing handles the 9-character prefix  <sub>2026-03-30 · `a4324a83`</sub>
- **New** — JWT audience configuration for custom slots  <sub>2026-03-30 · `1263e71d`</sub>
- **Improvement** — Partition-table guidance, merged-firmware flashing, embedded CA bundle  <sub>2026-03-30 · `da775bb2`</sub>
- **Docs** — Removed obsolete MQTT design docs  <sub>2026-03-28 · `384b80fc`</sub>
- **Docs** — README links to the MQTT Implementation Guide  <sub>2026-03-28 · `ff49d28f`</sub>
- **New** — Optional SNMP monitoring; concurrent MQTT slots 3 → 5  <sub>2026-03-28 · `202acacf`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-03-28 · `cc17c6b7`</sub>
- **New** — meshomatic preset; disable slots with no server configured  <sub>2026-03-27 · `3eacf56e`</sub>
- **Improvement** — Pre-allocated JSON publish buffer in PSRAM  <sub>2026-03-26 · `47dd2182`</sub>
- **New** — `reconnect()` added to PsychicMqttClient  <sub>2026-03-25 · `1b5884bd`</sub>
- **Improvement** — Lightweight JWT reconnect (token refresh without full teardown)  <sub>2026-03-25 · `af52a989`</sub>
- **Internal** — Full teardown/setup for JWT slots on reconnect  <sub>2026-03-24 · `e29c3d96`</sub>
- **Internal** — Standardized MQTT slot log format  <sub>2026-03-24 · `2bbca206`</sub>
- **New** — cascadiamesh preset; keepalive configuration  <sub>2026-03-24 · `eaf5fcbc`</sub>
- **Improvement** — Re-create JWT tokens when NTP reveals stale time  <sub>2026-03-24 · `1c98d1c6`</sub>
- **Internal** — Serial-availability checks before logging; circuit-breaker reconnect logic  <sub>2026-03-23 · `4a60f166`</sub>
- **New** — MeshRank preset (token auth, custom topic templates)  <sub>2026-03-22 · `95874f0c`</sub>
- **Fix** — Dynamic MQTTBridge allocation to avoid an ESP32 static-init crash  <sub>2026-03-21 · `c67fb12b`</sub>
- **Build** — Build script: cached project config, artifact handling, ESP32 binary merge  <sub>2026-03-21 · `bf8a3a7a`</sub>
- **Improvement** — Active connection slots limited by available memory (PSRAM-aware)  <sub>2026-03-20 · `542f8a31`</sub>
- **New** — Up to 3 configurable connection slots with built-in presets (LetsMesh US/EU, MeshMapper)  <sub>2026-03-20 · `b43e9618`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-03-20 · `abe6e046`</sub>
- **Change** — Stopped enabling MQTT analyzer servers by default in the example sketches  <sub>2026-03-07 · `304719e8`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-03-06 · `db8b4419`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-03-04 · `56ac85fa`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-03-03 · `dcbbe5a6`</sub>

### February 2026

- ⬆ **Upstream sync** — Synced with upstream MeshCore dev (Packet.cpp fix)  <sub>2026-02-26 · `8b359452`</sub>
- **Internal** — Multibyte path handling in Packet / MQTTMessageBuilder  <sub>2026-02-25 · `c8e220b1`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-02-25 · `51e9907f`</sub>
- **Change** — Removed an unused preprocessor directive in MyMesh  <sub>2026-02-25 · `ee1a9b4a`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-02-24 · `397a48fc`</sub>
- **Improvement** — Keepalive set to 45s to hold WebSocket connections through Cloudflare  <sub>2026-02-16 · `2d4b7a64`</sub>
- **Build** — heltec_v4 uses the `heltec_v4_oled` config for observer / room-server  <sub>2026-02-16 · `88ce0d33`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-02-15 · `e89cbee8`</sub>
- **Improvement** — Simplified KISS noise-floor sampling  <sub>2026-02-07 · `776131e2`</sub>
- **Fix** · `kiss_modem` — Improved RX delivery and noise-floor sampling  <sub>2026-02-06 · `f445b5ac`</sub>
- **Improvement** — Better NTP synchronization in MQTTBridge  <sub>2026-02-06 · `ba4243b5`</sub>
- **Improvement** — WiFi management and fragmentation recovery  <sub>2026-02-04 · `26aaace9`</sub>
- **New** — PSRAM-backed memory management in MQTTBridge  <sub>2026-02-04 · `1d0d33f9`</sub>
- **New** — PSRAM diagnostics at MQTTBridge init  <sub>2026-02-04 · `abcfe609`</sub>
- **Build** — mbedTLS configuration tuned across variants  <sub>2026-02-04 · `21158e1f`</sub>
- **Fix** · `kiss` — Periodic noise-floor calibration and AGC reset  <sub>2026-02-03 · `0fb57033`</sub>
- **Fix** — Memory use and status reporting in the MQTT bridge  <sub>2026-02-02 · `498566e6`</sub>

### January 2026

- **Internal** — Clarified packet ownership / memory management in MQTTBridge  <sub>2026-01-31 · `f91b715e`</sub>
- **New** — `recv_errors` in the `CMD_GET_STATS` packets response  <sub>2026-01-29 · `019bbf74`</sub>
- **New** — Receive-error tracking in Dispatcher and the message builder  <sub>2026-01-29 · `ee577314`</sub>
- **Fix** — Display header include for heltec_v4 when `DISPLAY_CLASS` is set directly  <sub>2026-01-27 · `bb27cded`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-01-27 · `d96c900f`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-01-26 · `2a84e58b`</sub>
- **Improvement** — MQTTBridge memory usage and NTP handling  <sub>2026-01-24 · `9e1ce23e`</sub>
- **Improvement** — MQTTBridge status handling and publish logic  <sub>2026-01-23 · `c67c3295`</sub>
- **Internal** — MQTTBridge connection handling for stability / responsiveness  <sub>2026-01-22 · `c055228c`</sub>
- ⬆ **Upstream sync** — Synced with upstream MeshCore dev  <sub>2026-01-21 · `39ba020f`</sub>
- **Internal** — MQTTBridge moved onto a FreeRTOS task for responsiveness  <sub>2026-01-21 · `ed27ebd0`</sub>
- **New** — Configurable WiFi power-save mode preference  <sub>2026-01-18 · `56f98997`</sub>
- **Internal** — HeltecTrackerV2 / HeltecV4 init for GC1109 FEM  <sub>2026-01-13 · `3eaca31f`</sub>
- **Docs** — Owner configuration commands documented  <sub>2026-01-12 · `58cdd60c`</sub>
- **Internal** — Advert timer type consistency in MyMesh / SensorMesh  <sub>2026-01-08 · `ffa2a1ec`</sub>
- **New** — Device metadata setup at bridge init / restart  <sub>2026-01-03 · `2bd61c13`</sub>
- **Internal** — Config validation allows optional username / password  <sub>2026-01-03 · `d1093b43`</sub>
- **Internal** — JWTHelper / MQTTBridge efficiency cleanup  <sub>2026-01-02 · `e754317c`</sub>
- **Fix** — MQTT connection stability and CLI responsiveness  <sub>2026-01-02 · `98f176c7`</sub>
- **New** — Neighbour-info sorting; MQTTBridge memory tuning  <sub>2026-01-01 · `2185523d`</sub>

### December 2025

- **Docs** — WiFi power-save configuration documented  <sub>2025-12-30 · `915f8b8e`</sub>
- **Internal** — `loadPrefs` handles fresh installs and upgrades; migrates old prefs  <sub>2025-12-30 · `8fa99611`</sub>
- **Improvement** — Loop prioritizes radio RX for responsiveness  <sub>2025-12-29 · `617e3b17`</sub>
- **Internal** — Defer broker connect until WiFi + NTP ready; socket error logging  <sub>2025-12-17 · `5d4f1e4c`</sub>
- **Improvement** — Event-driven WiFi diagnostics and faster reconnect  <sub>2025-12-12 · `f7f1f838`</sub>
- **New** — WiFi power-save mode configuration (none / min / max)  <sub>2025-12-08 · `34c8bea7`</sub>
- **Fix** — LPS22HB pressure now reported in hPa (was kPa)  <sub>2025-12-08 · `b91b854a`</sub>
- **New** — WiFi TX power configuration (default 11 dBm)  <sub>2025-12-07 · `b82d7e43`</sub>
- **New** — Default bridge settings for fresh installs; JSON reuse to avoid fragmentation  <sub>2025-12-07 · `0b7c0888`</sub>
- **Improvement** — MQTT debug macros check Serial to prevent hangs  <sub>2025-12-06 · `3589043b`</sub>
- **Change** — Removed redundant settings writes in `savePrefs`  <sub>2025-12-04 · `03d519f8`</sub>
- **Build** — Source filter for the Xiao S3 WIO variant  <sub>2025-12-01 · `4f548ffc`</sub>

### November 2025

- **New** — `adc_multiplier` added to NodePrefs  <sub>2025-11-23 · `8fbdc98a`</sub>
- **Change** — IATA codes uppercased for consistency  <sub>2025-11-23 · `5cadf3d9`</sub>
- **Change** — `CMD_GET_STATS` split into core / radio / packet sub-types  <sub>2025-11-17 · `a3c9a073`</sub>
- **New** — IP address shown for MQTT bridge devices in UITask  <sub>2025-11-16 · `6b0c0e93`</sub>
- **New** — T-Beam ESP32 support; error log when source = tx but TX logging is off  <sub>2025-11-16 · `3c7ac9d1`</sub>
- **Build** — `MQTT_DEBUG` enabled for several build configs  <sub>2025-11-16 · `3726c472`</sub>
- **New** — MQTT observer support for Room Servers  <sub>2025-11-15 · `0cd0c36a`</sub>
- **Change** — Switched MQTT configs to observer mode across variants  <sub>2025-11-13 · `304a32db`</sub>
- **Internal** — Client version string generation  <sub>2025-11-13 · `aa242e78`</sub>
- **Improvement** — WiFi power-save + reduced TX power to limit LoRa interference; retry fix when no brokers connected  <sub>2025-11-10 · `bafa5426`</sub>
- **Internal** — Statistics use binary frames instead of JSON  <sub>2025-11-09 · `80d6dd43`</sub>
- **New** — IATA validation blocks publishing without an IATA code  <sub>2025-11-08 · `25d40f02`</sub>
- **Fix** — Restored status-publish retry delay to prevent server spam  <sub>2025-11-08 · `9e06fffc`</sub>
- **New** — Added missing token-expiration / reconnection member variables  <sub>2025-11-08 · `453c4184`</sub>
- **Change** — Removed WiFi credentials from platformio.ini (use CLI / build flags)  <sub>2025-11-08 · `921c6112`</sub>
- **Internal** — MQTT preferences handling in CommonCLI  <sub>2025-11-08 · `5a816be8`</sub>
- **Internal** — `formatStatsReply` uses the new member variables  <sub>2025-11-08 · `c9aa536c`</sub>
- **Build** — Explicit `paulstoffregen/Time` dependency to fix PIO compile  <sub>2025-11-07 · `72ca50b9`</sub>
- **Build** — Dropped the CayenneLPP patch script; updated ArduinoJson  <sub>2025-11-07 · `fef9225b`</sub>
- **Fix** — Timezone command parsing lengths corrected  <sub>2025-11-07 · `b89ceeea`</sub>
- **New** — Statistics commands and response handling in MyMesh  <sub>2025-11-07 · `df4dab85`</sub>
- **New** — MQTT email support in CommonCLI / JWTHelper  <sub>2025-11-06 · `1ed18f9e`</sub>
- **New** — MQTT owner public-key support  <sub>2025-11-06 · `e5dbd56b`</sub>
- **Improvement** — Status reporting and stats collection  <sub>2025-11-01 · `e4ff06cb`</sub>

### October 2025

- **Improvement** — MQTTBridge logging and connection handling  <sub>2025-10-31 · `7df28557`</sub>
- **Improvement** — Packet handling and memory management in MQTTMessageBuilder / MQTTBridge  <sub>2025-10-31 · `eee02025`</sub>
- **New** — Memory monitoring and queue-size reporting  <sub>2025-10-29 · `e77beff0`</sub>
- **Internal** — In-place base64url encoding; cleanup frees queued packets / timezone objects  <sub>2025-10-27 · `1219668f`</sub>
- **Change** — Defer MQTT connect until WiFi credentials are valid (requires reboot)  <sub>2025-10-27 · `3851a84b`</sub>
- **Improvement** — Dynamic build date and client versioning  <sub>2025-10-26 · `c23663da`</sub>
- **New** — CLI config for `mqtt.server` / `username` / `password` / `port`  <sub>2025-10-26 · `eab70c3c`</sub>
- **New** — Let's Mesh Analyzer integration  <sub>2025-10-26 · `a6453556`</sub>
- **New** — Station G2 repeater bridge build target; docs  <sub>2025-10-26 · `f6a77d2f`</sub>
- **New** — Timezone handling; raw-data packet output with proper hashes / timestamps  <sub>2025-10-25 · `787af7b0`</sub>
- **New** — Timezone support in the MQTT Bridge and CLI  <sub>2025-10-25 · `26c4b970`</sub>
- **New** — Initial MQTT Bridge implementation with WiFi CLI configuration  <sub>2025-10-25 · `efc15eb6`</sub>

<!-- gen_changelog:hashes — auto-maintained list of every processed commit; do not edit by hand
985fda13 8bf590b1 e80a5ded 0844eee1 8fa38707 002e8d4a b45373a3 c29ede05
6723776f 981ed246 dcc8f826 c0c845f5 1296aa77 38568eb1 c41805d0 f717d673
f3c6c348 5a004f37 3cde9c10 daf9ee47 a8668840 a865d0a3 19f95001 6a3ed5d4
fc99d6b3 16dc49fa 80355f32 08847342 b9f478c9 303cf8c2 ff031f48 b37db668
78e1500a 9f8f2d05 0b05aede 457edf69 5a5e5373 753eb72f 32449e62 673361b6
8be27e4e bfcf0176 0a4f002f 7b21be3e 6211885c 0d280257 255fce7f c1989d6f
ee4e39bc 70722a58 bb67b04e 7d0c5bce cfec3a5b ac2662c5 d6712c69 e9ff1ae0
1ff9437f 563d9a7d 0ed29cb7 ab121708 074ac3e7 f4a4fd7c ab6685a1 13fbcd91
ff2df2b7 0c190dac 961f8293 7e4f75c9 74e45a79 3b46e9ee 1c524a93 47b632aa
258a0d72 f0962eff cf4ec3f6 0e82271e a4324a83 1263e71d da775bb2 384b80fc
ff49d28f 202acacf cc17c6b7 3eacf56e 47dd2182 1b5884bd af52a989 e29c3d96
2bbca206 eaf5fcbc 1c98d1c6 4a60f166 95874f0c c67fb12b bf8a3a7a 542f8a31
b43e9618 abe6e046 22eb9b87 2b637655 304719e8 db8b4419 56ac85fa dcbbe5a6
8b359452 c8e220b1 51e9907f ee1a9b4a 397a48fc 2d4b7a64 88ce0d33 e89cbee8
776131e2 f445b5ac ba4243b5 26aaace9 1d0d33f9 abcfe609 21158e1f 0fb57033
498566e6 f91b715e 019bbf74 ee577314 bb27cded d96c900f 066df192 2c99967c
2a84e58b 9e1ce23e c67c3295 c055228c 39ba020f ed27ebd0 56f98997 3eaca31f
58cdd60c ffa2a1ec 2bd61c13 d1093b43 e754317c 98f176c7 2185523d 915f8b8e
8fa99611 617e3b17 5d4f1e4c f7f1f838 34c8bea7 b82d7e43 0b7c0888 3589043b
03d519f8 4f548ffc 8fbdc98a 5cadf3d9 3726c472 6b0c0e93 3c7ac9d1 158748d4
44c24515 304a32db aa242e78 bafa5426 25d40f02 9e06fffc 3feb2cd5 ad68a29f
cf3a9c31 453c4184 b04a1a1d 0de7da84 921c6112 c5e2f18d 5a816be8 72ca50b9
fef9225b b89ceeea 1ed18f9e e5dbd56b e4ff06cb 7df28557 e77beff0 eee02025
2b047599 1219668f 3851a84b eab70c3c c23663da a6453556 f6a77d2f 787af7b0
26c4b970 efc15eb6 0cd0c36a bffbbb76 72811df6 a3875d87 dd9edbde a4aace61
09bc9cbc 4d7282c3 77169810 c0c56039 c36aac9a b15912fe 76a5caa0 a0e14f4b
2876ea6e ca55c9bf 97815834 fbc499e7 39850fa4 a8474c7c 8f34d966 8ca969be
9352db1e 08fb3046 ea134e43 46041130 8261633c bba6d896 58b73343 ed70ceb2
180c1d49 e9fe66c1 f39d2299 91cc4f50 ee6a7565 b91b854a a3c9a073 39f83efb
80d6dd43 c9aa536c df4dab85
-->
71b92c83
50154563
618c849d
8b084d5a
454afec9
004d308e b679c0d7 e84c2665 3719ebb9 dec66838 c1885fcc
addb637b
730eb37d
5acfdd73
a6851813
125ddac1 b5797da4
7416d632
b458ac42
c39ab639
706d1c7e
7e0ffdbe
9535f243 2eb41bae 55110ffa 5a1a0cd5 3d80c092 58b9cb66 7076ff5b df90673d e905451d c3b8633a 3e1b8638 4b7a3122 ae9c01f0 b2e79d47 1c9c6292 1d521613 847be34e 9bbc4382 258ca46c 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 4cff7969
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 cd6ad233
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 c119ad2a
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 eca1f2c0
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 cdcef6e1
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 ba1dbefb
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 b7c14592 53c39dc2 1eaa680e
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 d7a7e1b6
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 6b3c543c 1454e4ca
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 df13d181
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 b3bd5ecd 028a5dca
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 cf1a8107
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 43bba0d3
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 90467ddd
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 e06bd756
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 80b4e405
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 26db31f6 5cb3fc18
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 59ca834f
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 ed674fdf
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 20b5b2e9
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 333e7869
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 76f44d7d
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 d14ec413 643a1ba4
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 8fc96f68
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 5313aa01
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 7ea93a64 df070833 4beb5472
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 36a931f2 9670035c
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 b8585bdc
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 bfc43e94
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 4fab9099
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 e2405430
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 73507bf5
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 482d7432
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 5000391c
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 dfee21a0 639c07a4 a7c1cc63 b7795720 cbbd01b6 dc44311e b7b3b4dc 26a8a3cb 30278ac5 7b60ee70 b5deaf93 1be09b9b db111449 9d5bd6f8 2e1a1410 b0cf29fb 3c170eb1 29a7016e 7767760f 686a2f24 f68a0fb9 4a6fe4e2 0e7a07af c67d4022 cece565e 15e3400a 38066a56 36831271 5094ece3 c51e7ea4 5f027f1a 8daa8609 f1390afa 4ff118ce 25bfac0e 17e68ecc f79d22c8 9fc90ee0 76a3300c 48799d53 7161fe95 a2a7ccee f5090667 8d7a47ab e36aee04 de320bc4 34a82201 69119815 d6f8a871 0ae6aa4d 634d98c2 ebca9bdd 328ed747 85c0e1de 2019a8c0 fed56111 c2b157dd 9609ae39 1b843111 2d55b95e d7229686 f25492c7 7b68371a 602077b1 7daccd9e 0c43fd58 8cec341d bd58d8af fbe608d6 2a77bec5 a71cc238 5bf6d3a0 36272384 675bc6b5 41cc36b7 cfff9d5c c6918643 0c86e0dc aba571ed 3c5b25c2 e00b29b4 52bd2719 ecbb5005 8b16af38 616fe96d dd7d1349 612c5213 69ec2866 4b390dfc fe3b5f8a d502bbaf d8fd3def 5828a3c5 37444be7 34037f20 a3a0a94d 46ee60da 28e586f0 716f54d4 126a2564 45379ad7 0bfc281a 73faa30c f156c0bd b27b475d aad3b09c 3b11540e 6961492f d148d0c6 8cbc5520 d90f657c 105d7147 b72b02f5 33d8766d d7109c18 d532e4ea 75d4656e c831e599 cac91c91 20826dcc 8abe26ba da37b6eb 4bcbcd8c 9988cb60 6cfdc61b 339bffa9 f9968ac1 8f12b89d b744b42a
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 1f79e91c
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 c28548ae c833da10 9141ad85 b93b6b15 e242cc6f 6be84eb4 53bae568 dbdf2d73 8d1a0eb3 23066573 b744b42a 95f32695 82040049 e2aa7b98 28dd599f c5bf3e99 ced0eb37 6c0ae4d2 47c80fec 6ff49201 f110a0b1
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201 8998409f
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201 4226649e
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201 2633b426 4afb3f7e 9c65e198 65d80bc9 cbb809b8 a1943a8e f652e7d1 ed8af1b7 622fdb97 8ec31dda a37ed607
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 6ff49201 cbb809b8 622fdb97 a37ed607
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 da204b8f dbfaefae 6ff49201 d489159c 40635a53 75f3e446 4c90db21 8ee21d2c 82755129 daec2e4e f4ba55be 88c824c1 c0c823b6 6ffadd6e f64852e2 21737949 74a3df32 b1ceaf01 168d4a0a 0d12ec7d 1a01344e ee2f866b 436bb65a 9597d9ca e88f7abe ec87ad1a cba8074b dad6d39c 28877f30 4bdbe33a 2b0ed000 2a6eabe1 1fe78ef9 44beeab0 73480d50 a0aec91c a00bad2a 3c7eb13d 3666cb6d 0a3b50bc 8fc07332 0cc6fdfe c5d987df 4a58d807 85fd9b09 fc361ca9 fcd92e98 86c4849e f3c81b55 018d6806 3e7e0322 06656d43 445eaf83 7ea615da 3975bc0b 50e2b2ac cdde4bf6 af2e3d98 17409e56 2c214063 50543c9b 9b739a9b 8fd68931 6c1f4c09 d8d72b78 d8ffae32 dfdcc25b 5ce284f0 a728d754 4c7b6450 d52192f7 2d4490bc 0a78712e ca986d40 abe838bf a1a8c194 7c2e78b9 b4daf8ca 4cf0038a d42c4249 f83a789a ad65f641 4c683b13 62ad163f 7aed5907 de19fccf eb39ca59 3c399087 9316f50d 946d6c4f f50a6a39 f72bdbad d180f097 16562621 25f26c30 6e7f3cdb c7818623 da6406e9 1bfbbf4b 4dca3688 3d2d0b5d 2c057b0f 6baffa75 33f1b109 91d9db9c a91009e3 43b55de2 f7ed2f17 383339ec 7004b81c 73098a44 6390763c f37445f8 7d0a602b cbb809b8 ee88192a 622fdb97 baf01a5c a0856bed 45d8f150 a37ed607 274997e9 a24dade1 e53755a5 3d1a5d4c 51fc3ac5 018c5e7d eac6e66b f6a6f3db 14b487da 79a0e840
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 401d1c6a
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 ff508d54 79a0e840 7a855310
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 e11a45e7
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 c0847cbd
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 b715f75c 0e342e07 f28d25fa 303c21ce
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 80563704 e633c767
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 e633c767 6fe70a5c
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 e633c767
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a 61ae0920 51cbab53 ad65f641 9316f50d 25f26c30 5527a26f 5a6027d3 9235d761 c387fc22 720f0f15 dc539d2d f4f394c0 a94f510f 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 a0eaa624 79a0e840 de5d6697 d58042d8 10612f7d 480c540b f339beb2 01432e4d 7b743985 45cf7eb7 405a7d52 5c5c8329 5c5a2235 c5d087b0 30d56837 a2372240 fd3306c7 322cd638 334e5108 bad8abf6 95e61317 1611a26f 09904339 461c9a06 a27e686d 1cdafda7 2b4595c3 e633c767 b6b624ad f19e2b79 2da7bb4a a8c82485 6d1e7bec c6a43bb4 cda9f867 03d43acc f478ec64 088a7766 2aabb89f 33f78746 984b294e 7385cdf3 12e67100 7458d6ad 494931ff 330bbd1b 2820b900 fdf78b3e b9caad29 a54ac399 8572c987 d66ef8a3 eeb8cf7b 9a4418ec 613f802e 0f642534 6f8f592a baefed3a 5c9085af 2a7b2fdb 9f2f2560 51e00160 e267254c 93d17b92 76aacb73 6d6889e3 75610dfc 86ecda65 6c7df5a7 c7a99b51 fda23612 48dfdbed bd9d3fc6 7751ee82 eb11fef0 7bc86519 28fbe6c6 72c0b8e1 f68249de b716d33f a38f0b7b 90a1a144 96a5b0ab b3cc7570 5625d90d 6f18f7ae 225e7ef1 a2534d8b 159e1151 dedb33bd 9301174a 9c3f35e3 42652e16 460c71a0 d48ddde5 2b6f6372 622e123f 42f93252 90d1ae92 87aa9bc2 471f1f7b 3bc10793 691424a1 8baf2ffe 46a2f658 fd5f4227 8ed7666a 48be7632 cc8cdf9b 879c331f a988a14a cfcda2be 2b5f6c62 0aa1ba25 c1e9fa1e fad6d592 38cf17b2 3c65926d 1e76aae9 fbfb35d2 c5a2d0eb 333c3907 0ce7e63d ebf660d4 79a2ef69 10c48556 d68baead 34e658e2 d655c5f1 8d4978d7 481519aa 6b846f10 b2cd78e4 82600edf ad179ac7 98c27953 5920bf9e 50b7dd73 0b1713f8 30b953c0 cec1e6c2 fe197bd1 4d2919de b0e0dff8
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 2b4595c3 e633c767 eeb8cf7b 9a4418ec 76aacb73 6d6889e3 48dfdbed b3cc7570 5625d90d 6f18f7ae 225e7ef1 42652e16 460c71a0 d48ddde5 42f93252 471f1f7b 48be7632 cc8cdf9b fad6d592 38cf17b2 3c65926d 79a2ef69 d68baead 34e658e2 b0e0dff8
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 2b4595c3 e633c767 eeb8cf7b 9a4418ec 76aacb73 6d6889e3 48dfdbed b3cc7570 5625d90d 6f18f7ae 225e7ef1 42652e16 460c71a0 d48ddde5 42f93252 471f1f7b 48be7632 cc8cdf9b fad6d592 38cf17b2 3c65926d 79a2ef69 d68baead 34e658e2 b0e0dff8 b76895b8
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 2b4595c3 e633c767 eeb8cf7b 9a4418ec 76aacb73 6d6889e3 48dfdbed b3cc7570 5625d90d 6f18f7ae 225e7ef1 42652e16 460c71a0 d48ddde5 42f93252 471f1f7b 48be7632 cc8cdf9b fad6d592 38cf17b2 3c65926d 79a2ef69 d68baead 34e658e2 b0e0dff8
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 2b4595c3 e633c767 eeb8cf7b 9a4418ec 76aacb73 6d6889e3 48dfdbed b3cc7570 5625d90d 6f18f7ae 225e7ef1 42652e16 460c71a0 d48ddde5 42f93252 471f1f7b 48be7632 cc8cdf9b fad6d592 38cf17b2 3c65926d 79a2ef69 d68baead 34e658e2 b0e0dff8
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 2b4595c3 e633c767 eeb8cf7b 9a4418ec 76aacb73 6d6889e3 48dfdbed b3cc7570 5625d90d 6f18f7ae 225e7ef1 42652e16 460c71a0 d48ddde5 42f93252 471f1f7b 48be7632 cc8cdf9b fad6d592 38cf17b2 3c65926d 79a2ef69 d68baead 34e658e2 b0e0dff8
5a1a0cd5 3e1b8638 ae9c01f0 1d521613 9bbc4382 0c41f683 0e7a07af 17e68ecc 4b390dfc 28e586f0 b744b42a 95f32695 dbfaefae 6ff49201 e88f7abe ec87ad1a ad65f641 9316f50d 25f26c30 91d9db9c 43b55de2 cbb809b8 ee88192a 622fdb97 baf01a5c 45d8f150 a37ed607 79a0e840 2b4595c3 e633c767 eeb8cf7b 9a4418ec 76aacb73 6d6889e3 48dfdbed b3cc7570 5625d90d 6f18f7ae 225e7ef1 42652e16 460c71a0 d48ddde5 42f93252 471f1f7b 48be7632 cc8cdf9b fad6d592 38cf17b2 3c65926d 79a2ef69 d68baead 34e658e2 b0e0dff8
