# vocahq.com

Static GitHub Pages site for the VocaHQ ecosystem homepage.

## Local checks

```bash
cd web
npm test
npx --yes html-validate@9 index.html
npx --yes stylelint@16 --config stylelint.config.mjs styles.css
```

The checks use Node's standard library and cover product truth (every device
card against the table in `PRODUCT.md`), local assets and page weight,
labelled evidence, metadata and schema, unique IDs, in-page links,
no-script fallbacks, no-gradient/no-Netlify boundaries, optional-gateway
wording, and the three in-flow how-it-works steps.

For a browser review:

```bash
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/` and check 360, 390, 768, 1024, 1440 and 1920 px,
light and dark, with reduced motion on and off. Confirm no horizontal overflow,
nothing spilling out of its box, decoded images, visible reveal content, no
console errors, keyboard navigation, mobile-menu focus return, FAQ disclosure,
the hero device rail, Pause motion, and reduced-motion behavior.

## Product language

The product availability language is maintained in [`../PRODUCT.md`](../PRODUCT.md).
Gateway remains represented with code-native diagrams so the page explains the
network boundary without implying a hosted Voca cloud. Product visuals in
`assets/media/` are real captures, renders, or published screenshots, each
labelled on the page; see `DESIGN.md` for what each label means.

## Deployment

The repository-root workflow publishes `web/` to GitHub Pages only after a
push to `main`. `CNAME` remains `vocahq.com`. There is no Netlify or alternate
hosting configuration.
