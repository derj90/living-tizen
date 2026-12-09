# TizenBrew 2.0.5 startup candidate

Upstream base d6a797b0b270d65adcbaab64c5c10e0f5fac49b5. Based on the timing issue reported in https://github.com/reisxd/TizenBrew/issues/151 (December 4, 2026).
The first exit to relaunch in debug mode is intentional upstream. This candidate queues CanLaunchModules until the new UI signals Ready; it does not promise to eliminate the internal relaunch.
Tests: node syntax and simulated old/new socket ordering, duplicate Ready, closed socket, startup reset. Not built, signed, or tested on the TV. Living stable channel remains 0.4.3. Developer host on TV is 127.0.0.1; do not change without a validated installation plan.

## Compiled candidate (2026-12-09)

`build/TizenBrewStandalone-Old-startup-UNSIGNED.wgt` replaces only the compiled service in the official v2.0.5 WGT; old signature XML removed because it is no longer valid. No other archive entries changed. SHA256: `24e20cb065779246bc6520ce10f1e8d0e5f05652da580554064a4696cc76d04e`. Babel from upstream lockfile; ncc 0.38.3. Zip integrity and JS syntax checked. Original GPL-3.0 source: https://github.com/reisxd/TizenBrew/tree/v2.0.5 plus the patch in this directory. NOT signed, NOT installed, NOT a stable Living release. Need an authorized signing profile and normal TV deployment; do not uninstall current package or reset storage to force a signature mismatch.
