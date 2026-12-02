declare module "virtual:provenance" {
  /** id -> category (3 = AI-assisted, 4 = AI-generated) of the pictures that carry a mark (vite.config.ts "provenance", src/provenance/inventory.ts) */
  const marks: Record<string, number>;
  export default marks;
}
