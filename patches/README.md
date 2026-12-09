# TizenBrew 2.0.5 startup candidate

Upstream base d6a797b0b270d65adcbaab64c5c10e0f5fac49b5. Based on the timing issue reported in https://github.com/reisxd/TizenBrew/issues/151 (December 4, 2026).
The first exit to relaunch in debug mode is intentional upstream. This candidate queues CanLaunchModules until the new UI signals Ready; it does not promise to eliminate the internal relaunch.
Tests: node syntax and simulated old/new socket ordering, duplicate Ready, closed socket, startup reset. Not built, signed, or tested on the TV. Living stable channel remains 0.4.3. Developer host on TV is 127.0.0.1; do not change without a validated installation plan.
