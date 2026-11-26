/// <reference types="svelte" />
/// <reference types="vite/client" />

declare module '*.txt?work' {
  import type { NormalizedText } from './engine/works/normalize';
  const work: NormalizedText;
  export default work;
}
