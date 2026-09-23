/** The one call used from wawoff2 (MIT), which ships no types. */
declare module "wawoff2" {
  export function decompress(woff2: Uint8Array): Promise<Uint8Array>;
}
