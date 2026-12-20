import { NextResponse } from "next/server"

const WEBHOOK_URL =
  "https://services.leadconnectorhq.com/hooks/E6Zx9hgkIzR16FVsQlAg/webhook-trigger/437e8cd9-f92b-4eac-8310-661ba16926e5"

const VARIANTS = ["control", "b", "c", "d", "e"]

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
    }

    // variant + offer ride along to GHL; default so a missing value is still attributable
    const body = {
      ...payload,
      variant: VARIANTS.includes(payload.variant) ? payload.variant : "control",
      offer: payload.offer === "elegant-discovery" ? "elegant-discovery" : "elegant-35k",
    }

    const webhookResponse = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    })

    if (!webhookResponse.ok) {
      return NextResponse.json({ error: "Webhook delivery failed" }, { status: 502 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to process submission" }, { status: 500 })
  }
}
