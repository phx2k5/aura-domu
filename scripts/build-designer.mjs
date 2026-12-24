// Rebuild the optional modules after editing src/designer.
import {execFileSync} from 'node:child_process';
import {copyFileSync, mkdirSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const bin = process.env.ESBUILD || 'esbuild';
if (execFileSync(bin, ['--version'], {encoding:'utf8'}).trim() !== '0.25.12') {
  throw new Error('Use esbuild 0.25.12 for reproducible bundles');
}
const cwd = fileURLToPath(new URL('../src/designer/', import.meta.url));
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
mkdirSync(dist, {recursive:true});
const entries = {
  templates: "export {canUsePersonalTabs} from './creator/source.mjs';export {openCommunity} from './community/host.mjs';export {labels} from './integration/labels.mjs'",
  looks: "export {artURL, looks} from './creator/art.mjs'",
  kit: "export {validateKit, fontFaces, kitTile, kitPage} from './kit/kit.mjs';export {kitCSS} from './kit/css.mjs';export {pageCSS} from './kit/page.mjs';export {pageArt} from './kit/panel.mjs'",
  designer: "export {mountDesigner} from './creator/designer.mjs'"
};
for (const [name, input] of Object.entries(entries)) {
  execFileSync(bin, ['--bundle','--format=esm','--target=es2022','--minify','--charset=utf8',
    '--outfile='+join(dist, name+'.js')], {cwd,input});
}

// The typefaces of the kit lie beside the module. A browser loads only those a page uses.
const fonts = join(cwd,'kit/fonts');
mkdirSync(join(dist,'fonts'), {recursive:true});
for (const file of readdirSync(fonts)) copyFileSync(join(fonts,file), join(dist,'fonts',file));
