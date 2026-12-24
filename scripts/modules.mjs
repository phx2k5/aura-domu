// The modules loaded on demand get a fingerprint of their content in the address, like images, fonts and languages.
// Without it a browser can combine a new card with a module it still has in its cache.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

export function moduleVersions(source, root = '.') {
  return source.replace(/import\('\.\/([a-z]+\.js)'\)/g, (_, file) => {
    const hash = createHash('sha256').update(fs.readFileSync(path.join(root, 'dist', file))).digest('hex').slice(0, 16);
    return `import('./${file}?v=${hash}')`;
  });
}
