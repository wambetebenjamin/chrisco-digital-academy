# 📦 models/ — downloaded AI weights live here (never in git)

This folder is the landing spot for AI model files you download with:

```bash
./scripts/fetch-models.sh          # Ollama (recommended — no files here needed)
./scripts/fetch-models.sh hf       # GGUF weights cloned into this folder
```

## Why the weights are NOT committed to the repository

| Reason | Detail |
|---|---|
| **GitHub file limit** | GitHub rejects any file over **100 MB**. The smallest useful model here is ~1.6 GB; typical ones are 2–19 GB. |
| **Repo size** | Cloning the whole repository would download gigabytes for every contributor and every Vercel build. |
| **Vercel can't run them** | The deployed site calls the free API chain (`/api/chat`). Weights run on **your machine or a hub laptop** via Ollama — next to the runtime, not inside git. |
| **Updates** | Model authors publish new quantisations constantly; `ollama pull` / `hf download` always gets the latest, git history never does. |

Everything in here is **gitignored** (except this README). If you ever see model files
staged in `git status`, do not commit them — run:

```bash
git rm --cached models/*.gguf   # unstage, keep the files on disk
```

## Quick start

```bash
./scripts/fetch-models.sh ollama gemma3    # 140+ languages incl. Swahili (~3 GB)
./scripts/fetch-models.sh ollama qwen3     # best all-round small model (~3 GB)
```

Then point the site at it locally: `OLLAMA_URL=http://localhost:11434` in `.env.local`.

Full details, free API keys and licences: see [../FREE-AI-MODELS.md](../FREE-AI-MODELS.md).
