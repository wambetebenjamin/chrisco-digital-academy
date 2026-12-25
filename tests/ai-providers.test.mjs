/*
 * AI provider chain tests (free-only rule enforced).
 *
 * Run with: npm test
 * Covers the pure parts of app/lib/aiProviders.js: provider detection from
 * env, the system prompt built from the real catalogue, reply capping,
 * message validation, rate limiting, and the fail-over walk across providers
 * (with fetch stubbed — no network, no cost).
 */
import test from "node:test"
import assert from "node:assert/strict"

import {
  buildSystemPrompt,
  capReply,
  chatWithProviders,
  configuredProviders,
  rateLimitHit,
  resolveProvider,
  sanitizeMessages,
} from "../app/lib/aiProviders.js"
import { courses } from "../app/data/courses.js"
import { org } from "../app/data/org.js"

test("the system prompt carries the full catalogue and the East-Africa-plus-world audience", () => {
  const prompt = buildSystemPrompt()
  for (const course of courses) {
    assert.ok(prompt.includes(course.title), `missing course: ${course.title}`)
  }
  assert.ok(prompt.includes(org.email))
  assert.ok(prompt.includes("Kenya, Uganda and Tanzania"))
  assert.ok(prompt.includes("worldwide"))
  assert.ok(prompt.includes("CHRISCO Youth Aflame"))
  assert.ok(prompt.length < 8000, "prompt should stay small enough for free tiers")
})

test("no env → no providers → the route can fall back instantly", () => {
  assert.deepEqual(configuredProviders({}), [])
})

test("keys enable providers in the documented free order", () => {
  const env = { GROQ_API_KEY: "g", GEMINI_API_KEY: "m", OPENROUTER_API_KEY: "o" }
  assert.deepEqual(configuredProviders(env).map((p) => p.name), ["groq", "gemini", "openrouter"])
})

test("ollama joins the chain only when OLLAMA_URL points at it", () => {
  assert.equal(resolveProvider("ollama", {}), null)
  const local = resolveProvider("ollama", { OLLAMA_URL: "http://localhost:11434/v1" })
  assert.equal(local.name, "ollama")
  assert.equal(local.model, "qwen3:4b")
  const chained = configuredProviders({ OLLAMA_URL: "http://localhost:11434", GROQ_API_KEY: "g" })
  assert.deepEqual(chained.map((p) => p.name), ["ollama", "groq"])
})

test("AI_PROVIDER pins or disables the chain", () => {
  assert.deepEqual(configuredProviders({ AI_PROVIDER: "off", GROQ_API_KEY: "g" }), [])
  assert.deepEqual(configuredProviders({ AI_PROVIDER: "none" }), [])
  assert.deepEqual(
    configuredProviders({ AI_PROVIDER: "gemini", GEMINI_API_KEY: "m", GROQ_API_KEY: "g" }).map((p) => p.name),
    ["gemini"],
  )
  // Pinned to a provider whose key is missing → nothing configured.
  assert.deepEqual(configuredProviders({ AI_PROVIDER: "groq" }), [])
})

test("capReply keeps replies short and readable", () => {
  assert.equal(capReply("All good."), "All good.")
  const long = "This is a sentence that goes on and on. ".repeat(40)
  const capped = capReply(long, 200)
  assert.ok(capped.length <= 200)
  assert.ok(capped.endsWith(".") || capped.endsWith("…"))
  assert.equal(capReply(""), "")
})

test("sanitizeMessages bounds what the client may send", () => {
  assert.equal(sanitizeMessages(null), null)
  assert.equal(sanitizeMessages([]), null)
  assert.equal(sanitizeMessages("hi"), null)
  assert.equal(sanitizeMessages([{ role: "system", content: "x" }]), null)
  assert.equal(sanitizeMessages([{ role: "user", content: "   " }]), null)
  const ok = sanitizeMessages([
    { role: "user", content: "Which course?" },
    { role: "assistant", content: "Freelancing." },
  ])
  assert.equal(ok.length, 2)
  const tooMany = Array.from({ length: 13 }, () => ({ role: "user", content: "x" }))
  assert.equal(sanitizeMessages(tooMany), null)
})

test("rate limit allows a burst then blocks until the window resets", () => {
  const ip = "203.0.113.7"
  const start = 1_000_000
  for (let i = 0; i < 15; i += 1) {
    assert.equal(rateLimitHit(ip, { limit: 15, now: start + i }), false)
  }
  assert.equal(rateLimitHit(ip, { limit: 15, now: start + 16 }), true)
  // A different IP has its own bucket.
  assert.equal(rateLimitHit("198.51.100.2", { limit: 15, now: start + 16 }), false)
  // After the window the bucket resets.
  assert.equal(rateLimitHit(ip, { limit: 15, now: start + 61_000 }), false)
})

test("chain fails over from a broken provider to the next free one", async () => {
  const originalFetch = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url) => {
    calls.push(String(url))
    if (String(url).includes("groq")) {
      return { ok: false, status: 500, json: async () => ({}) }
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: "Freelancing fits you best. Open the Courses page to enroll." } }] }),
    }
  }
  try {
    const env = { GROQ_API_KEY: "g", GEMINI_API_KEY: "m" }
    const result = await chatWithProviders({
      messages: [{ role: "user", content: "Which course for earning?" }],
      env,
      system: "system",
    })
    assert.ok(result, "a working provider should answer")
    assert.equal(result.provider, "gemini")
    assert.ok(result.message.includes("Freelancing"))
    assert.equal(calls.length, 2, "walks the chain: groq fails, gemini answers")
  } finally {
    globalThis.fetch = originalFetch
  }
})

test("all providers failing → null (route falls back to the keyword menu)", async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({}) })
  try {
    const result = await chatWithProviders({
      messages: [{ role: "user", content: "hello" }],
      env: { GROQ_API_KEY: "g" },
      system: "system",
    })
    assert.equal(result, null)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test("no configured providers → null without any network call", async () => {
  const originalFetch = globalThis.fetch
  let called = false
  globalThis.fetch = async () => {
    called = true
    return { ok: true, status: 200, json: async () => ({}) }
  }
  try {
    const result = await chatWithProviders({
      messages: [{ role: "user", content: "hello" }],
      env: {},
      system: "system",
    })
    assert.equal(result, null)
    assert.equal(called, false, "must not touch the network with nothing configured")
  } finally {
    globalThis.fetch = originalFetch
  }
})
