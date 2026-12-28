// node build.mjs  ->  index.html, styles.css, app.js here (the site), and dist/JustWhatWorks.html (single file)
// INDEX=1 node build.mjs  ->  the same, open to search engines. Use it only for the brand's own domain
import fs from 'fs';import path from 'path';
const CLIPS=JSON.parse(fs.readFileSync('clips/manifest.json','utf8'));globalThis.__opt={clips:CLIPS,...Object.fromEntries(fs.readdirSync('assets').map(f=>[f,1]))};
const T=await import('./src/templates.js');const {ORDER}=await import('./src/data.js');
const R=f=>fs.readFileSync(f,'utf8'),mime={webp:'image/webp',mp4:'video/mp4',woff2:'font/woff2'};
const strip=s=>s.replace(/^import .*$/gm,'').replace(/^export (const|let|function)/gm,'$1');
const js=`(()=>{${strip(R('src/data.js'))}\nconst{inr,ic,gallery,day}=(()=>{${strip(R('src/templates.js'))};return{inr,ic,gallery,day}})();\n${strip(R('src/app.js')).replace('//@@MOTION@@',()=>R('src/capsule.js')+R('src/motion.js')).replace('//@@SKY@@',()=>R('src/sky.js')+R('src/mols.js')+R('src/molecule.js'))}})();`.replace(/@@/g,'@\\u0040');
const face=(n,u,w,x='')=>`@font-face{font-family:"${n}";src:url(${u}) format("woff2");font-weight:${w};font-display:swap${x}}`;
const b64=f=>`data:${mime[f.split('.').pop()]};base64,${fs.readFileSync(f).toString('base64')}`;
const FF=[['Manrope','manrope','200 800',';unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212'],['Manrope','manrope-ext','200 800',';unicode-range:U+0100-0130,U+0132-0151,U+0154-02AF,U+20A0-20AB,U+20AD-20C0'],['DM Sans','dmsans','100 1000',';unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212'],['DM Sans','dmsans-ext','100 1000',';unicode-range:U+0100-0130,U+0132-0151,U+0154-02AF,U+20A0-20AB,U+20AD-20C0'],['JetBrains Mono','jetbrains','100 800','']];const faces=f=>FF.map(([n,u,w,x])=>face(n,f('fonts/'+u+'.woff2'),w,x)).join('');
const body=T.defs()+`<p class="nojs">Please turn on JavaScript to use the menu, your list and the animations.</p>`+T.header()+T.home()+ORDER.map(T.product).join('')+T.science()+T.learn()+T.about()+T.support()+T.footer()+T.dialogs()+`<script type="application/json" id="clip-manifest">${JSON.stringify(CLIPS)}</script>`;
const page=(b,css,s,fav)=>`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="format-detection" content="telephone=no">${process.env.INDEX?"":`<meta name="robots" content="noindex">`}<meta name="theme-color" content="#1e1c20"><title>Just What Works | Five daily supplement formulas</title><meta name="description" content="BioStack, Sleep Reset, ZeroDrift, MagElevate and Liver Detox. Five supplement formulas with every active listed on the label.">${fav}${css}</head><body>${b}${s}</body></html>`;
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');const fav=u=>`<link rel="icon" type="image/webp" href="${u}">`;
const css=R('src/styles.css')+R('src/motion.css')+R('src/brand.css')+R('src/store.css')+R('src/home.css')+R('src/world.css')+R('src/story.css');
fs.writeFileSync('styles.css',faces(u=>u)+css);fs.writeFileSync('app.js',js);
fs.writeFileSync('index.html',page(body.replace(/@@(.+?)@@/g,'assets/$1'),'<link rel="stylesheet" href="styles.css">','<script src="app.js"></script>',fav('assets/mark.webp')));
const miss=new Set;const one=body.replace(/@@(.+?)@@/g,(m,f)=>{if(!fs.existsSync('assets/'+f)){miss.add(f);return ''}return b64('assets/'+f)});
fs.writeFileSync('dist/JustWhatWorks.html',page(one+Object.keys(CLIPS).filter(n=>fs.existsSync(CLIPS[n].url)).map(n=>`<script type="text/plain" id="clip-${n}">${fs.readFileSync(CLIPS[n].url).toString('base64')}</script>`).join(''),`<style>${faces(b64)+css}</style>`,`<script>${js.replace(/<\/script/g,'<\\/script')}</script>`,fav(b64('assets/mark.webp'))));
console.log('missing',[...miss],(fs.statSync('dist/JustWhatWorks.html').size/1e6).toFixed(1)+' MB');
