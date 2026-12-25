/*
 * POST /api/chat — the CHRISCO Assistant's brain.
 *
 * Free-only provider chain (see app/lib/aiProviders.js):
 *   Ollama (downloaded model, offline) → Groq → Google AI Studio →
 *   OpenRouter ":free" → keyword-menu fallback.
 *
 * Responses are always JSON:
 *   { ok: true, message, provider }  — AI answered
 *   { ok: true, fallback: true }     — use the chatbot's built-in keyword menu
 *   { ok: false, error }             — bad request (400) or rate limited (429)
 *
 * The client treats any non-AI response as "fall back", so the chat keeps
 * working with zero configuration and zero cost.
 */
import { NextResponse } from "next/server"
import {
  buildSystemPrompt,
  chatWithProviders,
  configuredProviders,
  rateLimitHit,
  sanitizeMessages,
} from "../../lib/aiProviders"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function clientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  )
}

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 })
  }

  const messages = sanitizeMessages(body?.messages)
  if (!messages) {
    return NextResponse.json(
      { ok: false, error: "Send 1-12 messages, each with role 'user' or 'assistant' and text content." },
      { status: 400 },
    )
  }

  if (rateLimitHit(clientIp(request))) {
    return NextResponse.json(
      { ok: false, error: "Too many messages. Please wait a minute and try again." },
      { status: 429 },
    )
  }

  // No provider configured → instant fallback, no network call, no cost.
  if (configuredProviders().length === 0) {
    return NextResponse.json({ ok: true, fallback: true })
  }

  try {
    const result = await chatWithProviders({ messages })
    if (result) {
      return NextResponse.json(
        { ok: true, message: result.message, provider: result.provider },
        { headers: { "Cache-Control": "no-store" } },
      )
    }
  } catch {
    // fall through to the keyword menu
  }

  return NextResponse.json({ ok: true, fallback: true })
}
