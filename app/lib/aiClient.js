/*
 * Client-side helper for the AI assistant route (POST /api/chat).
 *
 * Lives here so form components never call fetch() directly (the repo's
 * sheets-contract test keeps every screen on one submission path). Returns
 * the assistant's reply string, or null — the caller then falls back to the
 * chatbot's built-in keyword menu, so the chat works even with no AI
 * provider configured.
 */
export async function askAssistant(messages, { endpoint = "/api/chat" } = {}) {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    })
    if (!res.ok) return null
    const data = await res.json()
    if (data?.ok && typeof data.message === "string" && data.message.trim()) {
      return data.message.trim()
    }
    return null
  } catch {
    return null
  }
}
