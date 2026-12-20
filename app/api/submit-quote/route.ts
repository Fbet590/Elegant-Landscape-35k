import { NextResponse } from "next/server"
import { VARIANT_OFFERS, isVariantKey } from "@/lib/offers"

const WEBHOOK_URL =
  "https://services.leadconnectorhq.com/hooks/E6Zx9hgkIzR16FVsQlAg/webhook-trigger/437e8cd9-f92b-4eac-8310-661ba16926e5"

const asTrimmedString = (value: unknown, maxLength: number) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= maxLength ? value.trim() : null

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const name = asTrimmedString(body.name, 120)
  const email = asTrimmedString(body.email, 254)
  const phone = asTrimmedString(body.phone, 20)
  if (!name || !email || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 })
  }

  const variant = body.variant ?? "control"
  if (!isVariantKey(variant)) {
    return NextResponse.json({ error: "Unknown variant" }, { status: 400 })
  }

  // The offer is derived from the variant on the server so the client can never mislabel a lead
  const payload = { name, email, phone, variant, offer: VARIANT_OFFERS[variant] }

  try {
    const webhookResponse = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    })

    if (!webhookResponse.ok) {
      return NextResponse.json({ error: "Webhook delivery failed" }, { status: 502 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to process submission" }, { status: 502 })
  }
}
