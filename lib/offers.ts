export const VARIANT_KEYS = ["control", "b", "c", "d", "e"] as const

export type VariantKey = (typeof VARIANT_KEYS)[number]
export type Offer = "elegant-35k" | "elegant-discovery"

export const VARIANT_OFFERS: Record<VariantKey, Offer> = {
  control: "elegant-35k",
  b: "elegant-35k",
  c: "elegant-35k",
  d: "elegant-35k",
  e: "elegant-discovery",
}

export function isVariantKey(value: unknown): value is VariantKey {
  return typeof value === "string" && (VARIANT_KEYS as readonly string[]).includes(value)
}
