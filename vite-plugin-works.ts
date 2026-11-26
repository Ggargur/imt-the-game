import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { normalizeWork } from './src/engine/works/normalize';

/**
 * Normalizes Work source texts at build time: `import w from './x.txt?work'`
 * yields the NormalizedText JSON instead of the raw file.
 */
export function worksPlugin(): Plugin {
  return {
    name: 'imt-works',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?');
      if (query !== 'work' || !file.endsWith('.txt')) return null;
      this.addWatchFile(file);
      const normalized = normalizeWork(readFileSync(file, 'utf8'));
      return `export default ${JSON.stringify(normalized)};`;
    },
  };
}
