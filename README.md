# Keenan Adityo — Portfolio

A single-page portfolio for Sad Keenanda Adityo, a software engineer based in Jakarta, Indonesia. It covers mobile development at CKL Cargo, past work at Traveloka and ADS Digital Partner, and selected mobile and full-stack web projects.

![Desktop portfolio preview](assets/preview-desktop.jpg)

[View the mobile preview](<assets/preview-mobile.jpg>)

## Local preview

Serve the project directory with Python. There’s no build step or package installation.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173>. The fonts, artwork and CV are local. Opening [index.html](<index.html>) directly also works, although browsers may open the CV in a PDF viewer instead of downloading it from a local file URL.

## Editing

- Edit the introduction, work, experience, profile and contact details in [index.html](<index.html>). Toolkit and education still have direct anchors inside the profile section.
- Each project uses a native `details` element. The `summary` contains the cover, name, description and technology list. The following `div` holds the case study. With JavaScript disabled, the project expands in place.
- Adjust the palette, spacing and typography in [styles.css](<css/styles.css>). The design follows the visitor’s reduced-motion preference.
- [main.js](<js/main.js>) manages navigation, the project dialog, email copying and the local WIB clock.
- To update the CV, replace [Keenan-Adityo-CV.pdf](<assets/Keenan-Adityo-CV.pdf>). The project covers are illustrative mockups. Use 960 × 780 WebP images to keep the existing proportions.

## Credits

- The Mount Slamet illustration uses [Mapzen terrain tiles](https://registry.opendata.aws/terrain-tiles/). SRTM terrain data courtesy of the U.S. Geological Survey. The projection, forest and mist are stylized.
- The locally hosted [DM Sans](<assets/fonts/dmsans-OFL.txt>) and [IBM Plex Mono](<assets/fonts/ibmplexmono-OFL.txt>) fonts are licensed under the SIL Open Font License 1.1.
