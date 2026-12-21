import { Config } from '@remotion/cli/config';

// Max quality defaults — zero nerfs!
Config.setVideoImageFormat('png');
Config.setConcurrency(2);
Config.setDelayRenderTimeoutInMilliseconds(180000);
