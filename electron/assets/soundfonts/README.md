# @signal-app/soundfonts

The SoundFonts that come with [signal](https://signalmidi.app): `A320U.sf2` and its drums, `A320U_drums.sf2`.
See `A320U-license.txt` for the license.

- The desktop app reads them from this directory.
- The web app downloads them from the first of these that works
  (`packages/core/src/entities/soundFont/factorySoundFont.ts`): jsDelivr, unpkg, signalmidi.app. unpkg serves the npm
  package of this directory. signalmidi.app is last because the files are large: Vercel charges for the transfer, and
  Cloudflare serves them for free as static files.

The addresses are cached forever. To change a file, raise the version here and in `factorySoundFont.ts`, point the commits
there at one that has the new files, and publish:

```sh
npm publish ./electron/assets/soundfonts
```
