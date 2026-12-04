# Flag images: source and licence

The 60 PNG files in this folder are national flags used on World Trip cards,
fact cards and passport stamps.

- **Source:** Flagpedia's image service, `https://flagcdn.com/w640/<code>.png`
  (for example `https://flagcdn.com/w640/in.png`). Download page:
  https://flagpedia.net/download
- **File names:** the two-letter ISO country code, lower case (`in.png`, `jp.png`, `us.png`).
- **Size:** 640 pixels wide, each at its flag's own official proportions.
- **Licence, as stated by Flagpedia:** the flag images are in the public domain,
  free for commercial and non-commercial use, with no attribution required.
  They are built from Wikimedia Commons vector files.
- **Changes made:** none. The files are bundled as downloaded and the app never
  crops, tints or stretches a flag (see `src/components/FlagImage.tsx`).

## Before a commercial release

Being public domain covers copyright only. Some countries also have their own
rules about how the national flag may be used.

- **India:** the Flag Code of India, 2002 and the Emblems and Names (Prevention
  of Improper Use) Act, 1950 restrict commercial use of the national flag. The
  app shows it only as one of 60 flags in an educational matching game, never
  in the icon, logo, store graphics or advertising. Get a short legal
  confirmation of that use before release.
- Keep every flag out of the app icon, logo, feature graphic and adverts.
