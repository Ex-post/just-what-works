# Just What Works website

A static site. No framework, no packages, no server code.

## Put it online with GitHub Pages
1. Put everything in this folder at the root of a repository. Use git or GitHub Desktop: the upload page on github.com takes 100 files at a time, and this folder has more.
2. Settings > Pages > Deploy from a branch > `main` > `/ (root)`.

`index.html`, `styles.css`, `app.js`, `assets/` and `fonts/` are the finished site. All paths are relative, so it works in a subfolder.

## Look at it on your computer
Run `python3 -m http.server` in this folder and open http://localhost:8000. Opening `index.html` by double-click will not load the bottle and capsule animations.

## Change something
Edit the files in `src/`, then run `node build.mjs` (Node 18 or later). Do not edit the root `index.html`, `styles.css` or `app.js`: the build overwrites them.

| File | Holds |
|---|---|
| `src/data.js` | Products, prices, doses, cautions, reviews |
| `src/templates.js` | Pages and text, research sources (`SRC`), blog links (`POSTS`) |
| `src/*.css` | Styles, joined in the order set in `build.mjs` |
| `src/app.js`, `motion.js`, `capsule.js`, `molecule.js`, `mols.js`, `sky.js` | Behaviour and animation |
| `clips/manifest.json` | Which file each moving picture uses |
| `source-panels/`, `3d-source/` | Label panels, jar models and Blender scripts. Not used by the live page |

The build also writes `dist/JustWhatWorks.html`, one offline file of about 47 MB. Git ignores it.

## Search engines
The page has a `noindex` tag, so a GitHub Pages copy does not compete with justwhatworks.in. For the launch on the brand's domain, build with `INDEX=1 node build.mjs`.

## What does not work yet
| Item | Now |
|---|---|
| Checkout and payment | Not built. "Your list" adds up prices and links to justwhatworks.in. The list does not carry over |
| Prices, stock, reviews | Typed into `src/data.js`. They do not update from the store |
| Newsletter, promo codes, PIN code check, order tracking | Not on the site. Each needs a service behind it |
| Contact form | Links to the form on justwhatworks.in, and to care@justwhatworks.in |
| Articles and policies | Open on justwhatworks.in |
| Instagram posts | Loaded from Instagram. Brand images show if Instagram is blocked |

## To confirm with the brand
1. MagElevate: 356 mg elemental magnesium a serving is above the US limit of 350 mg a day from supplements. BioStack adds 40 mg more. Check the limit that applies in India.
2. Lab reports, GMP and ISO certificates. The site makes no testing claim. It only repeats what the label says about the maker.
3. "Buy any 2, get BioStack free" is off until its terms are confirmed.
4. Sleep Reset: the store page mentions 5-HTP, the facts panel does not list it. The site follows the panel and keeps the antidepressant caution.
5. Liver Detox: milk thistle is 500 mg on the panel and 400 mg on a store image. The site uses 500 mg.
6. ZeroDrift: the front label says methylated B12, the panel says cyanocobalamin. The panel art also prints 2 mg at 91% RDA, which matches 2 mcg. The site uses the panel and 2 mcg.
7. MagElevate contains wheat germ extract, but no label has an allergen line.
8. Benefit words such as "Hepatic detox" and "Mitochondrial activation" are copied from the labels. Have them checked against FSSAI claim rules.

Photo and video credits are in `CREDITS.md`. Bottle and capsule scenes are 3D renders of the client's jar models. The article covers, except the coffee photo, are AI images.
