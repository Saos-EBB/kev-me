declare module "virtual:provenance" {
  /** id -> how much AI, for the pictures that carry a note (vite.config.ts "provenance", src/provenance/inventory.ts) */
  const marks: Record<string, "filter" | "partial" | "full">;
  export default marks;
}
