# 🆓 FREE AI Models for CHRISCO Digital Academy — $0, no credit card, ever

Rule for this project: **no paid tokens.** Every option below is either (A) a model you
download and own forever, or (B) an API key with a standing free tier that never asks for a
payment method. Verified December 2026.

---

## Option A — Download it and own it (100% free forever, works offline)

Yes — you can **download and clone models from Hugging Face** exactly like a GitHub repo.
The easiest runner is **Ollama** (it also exposes an OpenAI-compatible API your site can call).

### Install (one time)

```bash
# Linux/macOS (or download the Windows installer from ollama.com)
curl -fsSL https://ollama.com/install.sh | sh
```

**Or use the repo's helper script** (runs on your machine — weights are 1.6–19 GB, so they
are downloaded next to the runtime and gitignored, never committed; GitHub rejects files
over 100 MB):

```bash
./scripts/fetch-models.sh                  # Ollama + qwen3:4b (default)
./scripts/fetch-models.sh ollama gemma3    # Swahili-friendly model
./scripts/fetch-models.sh hf               # clone GGUF weights into ./models/
./scripts/fetch-models.sh hf all           # all four recommended GGUF repos
```

### Recommended models for the Course Advisor / Study Companion

| Model | Pull command | RAM needed | Why |
|---|---|---|---|
| **Qwen3 4B** | `ollama pull qwen3:4b` | ~3–4 GB | Best all-round small model, Apache 2.0, strong multilingual |
| **Gemma 3 4B** | `ollama pull gemma3:4b` | ~3–4 GB | **140+ languages incl. Swahili** — ideal for Kenya/Uganda/Tanzania |
| **Llama 3.2 3B** | `ollama pull llama3.2:3b` | ~3 GB | Tiny, fast, great on donated laptops |
| **Qwen2.5 3B Instruct** | `ollama pull qwen2.5:3b` | ~3 GB | Excellent instruction following for its size |
| **Phi-4-mini** | `ollama pull phi4-mini` | ~3 GB | Strong reasoning, MIT license |
| *(bigger hardware)* **Qwen3 8B** | `ollama pull qwen3:8b` | ~6–8 GB | Best quality that fits an 8 GB machine |

Rule of thumb: a 4-bit (Q4) model needs roughly **0.6–0.75 GB RAM per billion parameters**.
CPU-only laptops run 1–4B models fine (reading-speed output).

### Use them

```bash
ollama run gemma3:4b        # chat in the terminal to test
ollama serve                # already running: API on http://localhost:11434
```

Your Next.js route (`app/api/chat/route.js`) then calls `http://localhost:11434/v1/chat/completions`
(OpenAI-compatible) with `model: "gemma3:4b"` — **$0 forever, no key, no internet needed.**
This is the same pattern to use for the **offline study app** on donated tablets/laptops.

### Clone directly from Hugging Face (if you don't want Ollama)

```bash
# git clone works (files are stored with git-lfs)
git clone https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF

# or one-file download with the HF CLI
pip install -U "huggingface_hub[cli]"
huggingface-cli download Qwen/Qwen2.5-3B-Instruct-GGUF --local-dir ./models
```

GGUF = ready-to-run quantized files for llama.cpp/Ollama/LM Studio.
Licenses: Qwen (Apache 2.0), Llama 3.2 (Meta license, free use), Gemma (Google Gemma terms),
Phi (MIT) — all fine for a non-profit academy; check the model card before shipping.

---

## Option B — Free API keys (standing free tier, **no credit card**)

Verified free tiers as of Dec 2026 — get the key, set it as a server-side env var:

| Provider | Free models | Free limits | Card? | Get key |
|---|---|---|---|---|
| **Groq** ⭐ best default | gpt-oss-120b, gpt-oss-20b, Qwen3.8 27B, Whisper | 30 req/min · 1,000 req/day · 200K tokens/day | **No** | console.groq.com |
| **Google AI Studio** | Gemini Flash / Flash-Lite, Gemma 4 | per-project caps shown in AI Studio (resets daily) | **No** | aistudio.google.com |
| **OpenRouter** | any model ID ending `:free` (Gemma 4, Nemotron…) | 20 req/min · 50 req/day | **No** | openrouter.ai |
| **Cloudflare Workers AI** | Llama, Qwen, gpt-oss and more | 10,000 neurons/day | **No** | dash.cloudflare.com |
| **Cohere** (trial) | Cohere command models | 1,000 calls/month | **No** | dashboard.cohere.com |
| **SambaNova / NVIDIA NIM** | open models on free endpoints | generous free quotas | **No** | sambanova.ai / build.nvidia.com |

**Do NOT use (not free):**
- ❌ Hugging Face Inference — free credits essentially gone (only $0.10/month for free accounts)
- ❌ Mistral API — free keys now fail with HTTP 402 until you enable pay-as-you-go
- ❌ GitHub Models — retired July 2026
- ❌ Paid-only keys (OpenAI, Anthropic, etc.) — violates this project's $0 rule

---

## 🔗 Where to get every key — direct links

| What | Link (go here) | Click | You get |
|---|---|---|---|
| **Groq** ⭐ easiest | https://console.groq.com/keys | Sign up free (Google/GitHub/email) → **Create API Key** | `GROQ_API_KEY` |
| **Google AI Studio** | https://aistudio.google.com/apikey | Sign in with Google → **Create API key** | `GEMINI_API_KEY` |
| **OpenRouter** | https://openrouter.ai/keys | Sign up → **Create Key** (use models ending `:free`: https://openrouter.ai/models?max_price=0) | `OPENROUTER_API_KEY` |
| **Cloudflare Workers AI** (optional) | https://dash.cloudflare.com/ → Workers & Pages → Workers AI | Create API token with Workers AI permission | `CF_ACCOUNT_ID` + `CF_AI_TOKEN` |
| **Ollama** (download, no key) | https://ollama.com/download | Install → `ollama pull qwen3:4b` (models: https://ollama.com/library) | runs on `http://localhost:11434` |
| **Hugging Face** (clone models) | https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF · https://huggingface.co/Qwen/Qwen3-4B · https://huggingface.co/google/gemma-3-4b-it · https://huggingface.co/meta-llama/Llama-3.2-3B-Instruct | Download GGUF files (accept the model's license prompt if asked) | model weights you own |

Rules when creating keys: no payment method anywhere; make a **separate key for this project**
so you can revoke it alone; save each key in a password manager immediately (most consoles show
it only once).

## 🧭 Where to paste the keys on Vercel

**Direct page:** `https://vercel.com/<your-account>/chrisco-digital-academy/settings/environment-variables`
(e.g. https://vercel.com/wambetebenjamin/chrisco-digital-academy/settings/environment-variables —
if that 404s, use the navigation path below with your account name).

**Navigation path:** https://vercel.com/dashboard → **chrisco-digital-academy** project →
**Settings** → **Environment Variables** → **Add** (or **Bulk Add** to paste several at once).

Add these (choose **Secret** type, tick **Production + Preview + Development**):

```
GROQ_API_KEY        = gsk_...        (from console.groq.com/keys)
GEMINI_API_KEY      = AIza...        (from aistudio.google.com/apikey)
OPENROUTER_API_KEY  = sk-or-v1-...   (from openrouter.ai/keys)
```

Then **Deployments → ··· → Redeploy** — Vercel only applies new variables on a redeploy.
The chatbot starts using the first working provider automatically; no code changes needed.
(`OLLAMA_URL` is only for a machine you control — don't set it on Vercel unless that machine
is reachable from the internet.)

**Local testing instead:** create `.env.local` in the repo root (already gitignored) with the
same lines, then `npm run dev`.

## How to wire it into the site (pick one, keep the fallback)

1. One server route: `app/api/chat/route.js` — reads the `AI_PROVIDER` env var and walks the
   free chain (Ollama → Groq → Gemini → OpenRouter `:free`), falling back to the built-in
   keyword menu when nothing answers.
2. Provider order: **Ollama (local) → Groq → Google AI Studio → OpenRouter `:free` → keyword chatbot.**
3. Env vars (Vercel, server-side only, never exposed to the browser):
   - `AI_PROVIDER=ollama|groq|gemini|openrouter`
   - `GROQ_API_KEY=…` / `GEMINI_API_KEY=…` / `OPENROUTER_API_KEY=…`
   - `OLLAMA_URL=http://localhost:11434` (or your hub machine's address)
4. System prompt = the real course data from `app/data/courses.js` (single source of truth).
5. If the provider errors, times out, or runs out of quota → fall back to the existing
   keyword chatbot. The site must never break because AI is down.
6. Rate-limit per IP and cap replies (~500 chars + an Enroll/WhatsApp CTA).

**For the physical hubs (offline):** run Ollama + a 3–4B model on the donated laptops —
the AI advisor keeps working with no internet and no cost, same as the PDF handbooks.
