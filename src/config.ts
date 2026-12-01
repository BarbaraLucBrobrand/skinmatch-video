// Change these and re-render (see README.md).

/** The link shown in the last scene and in the captions file. */
export const APP_URL = 'https://claude.ai/artifact/8yb9m82vp3r4Uh8Nh3v8dE';

/** Put `skinmatch-promo.png` in public/ and set this to true to use it behind the last scene. */
export const USE_PROMO_IMAGE = false;
export const PROMO_IMAGE = 'skinmatch-promo.png';

/** The link without "https://" – shorter on screen. */
export const displayUrl = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
