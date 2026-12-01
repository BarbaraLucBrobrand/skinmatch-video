import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
// LinkedIn expects an AAC track: a silent one is added while there is no music.
Config.setEnforceAudioTrack(true);
Config.setOverwriteOutput(true);
