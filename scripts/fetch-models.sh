#!/usr/bin/env bash
# =============================================================================
# fetch-models.sh — download FREE AI models for CHRISCO Digital Academy
#
# Run this on YOUR machine (laptop, desktop or a hub computer), not inside
# Vercel. Models are 1.6-19 GB each, so they live next to the runtime —
# GitHub rejects any single file over 100 MB, which is why weights are never
# committed to this repository (see /models/README.md).
#
# Usage:
#   ./scripts/fetch-models.sh                 # easiest: Ollama (default)
#   ./scripts/fetch-models.sh ollama          # same as default
#   ./scripts/fetch-models.sh ollama gemma3   # pick the model tag
#   ./scripts/fetch-models.sh hf              # clone GGUFs into ./models (Hugging Face)
#   ./scripts/fetch-models.sh hf all          # clone all four recommended GGUF repos
#
# Everything here is $0: Ollama and the listed Hugging Face repos are free to
# download, no API key, no credit card. Licenses: Qwen (Apache 2.0),
# Gemma (Gemma terms), Llama (Meta license) — free for a non-profit academy.
# =============================================================================
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p models

die() { echo "ERROR: $1" >&2; exit 1; }
info() { echo "→ $1"; }

MODE="${1:-ollama}"
ARG2="${2:-}"

# ---------------------------------------------------------------------------
# Mode 1: Ollama — one command, runs anywhere, works offline afterwards
# ---------------------------------------------------------------------------
if [[ "$MODE" == "ollama" ]]; then
  command -v ollama >/dev/null 2>&1 ||
    die "Ollama is not installed. Download it first: https://ollama.com/download"

  MODEL_TAG="${ARG2:-qwen3:4b}"
  case "$MODEL_TAG" in
    qwen3|qwen)   MODEL_TAG="qwen3:4b" ;;
    gemma3|gemma) MODEL_TAG="gemma3:4b" ;;   # 140+ languages incl. Swahili
    llama3.2|llama) MODEL_TAG="llama3.2:3b" ;;
    qwen2.5)      MODEL_TAG="qwen2.5:3b" ;;
    phi4)         MODEL_TAG="phi4-mini" ;;
  esac

  info "Pulling ${MODEL_TAG} with Ollama (~2-4 GB, one time)…"
  ollama pull "$MODEL_TAG"
  info "Done. Test it:  ollama run ${MODEL_TAG}"
  info "The site's /api/chat route can now use it — set OLLAMA_URL=http://localhost:11434"
  exit 0
fi

# ---------------------------------------------------------------------------
# Mode 2: Hugging Face — clone GGUF weights into ./models (gitignored)
# ---------------------------------------------------------------------------
if [[ "$MODE" == "hf" ]]; then
  # Recommended, ungated repos (no login needed), Q4_K_M = best size/quality
  # for laptops. Format: <name>|<repo>
  REPOS=(
    "qwen3-4b|Qwen/Qwen3-4B-GGUF"
    "qwen2.5-3b|Qwen/Qwen2.5-3B-Instruct-GGUF"
    "llama3.2-3b|bartowski/Llama-3.2-3B-Instruct-GGUF"
    "gemma3-4b|unsloth/gemma-3-4b-it-GGUF"
  )

  SELECT="${ARG2:-qwen3-4b}"
  if [[ "$SELECT" == "all" ]]; then
    SELECTED=("${REPOS[@]}")
  else
    SELECTED=()
    for entry in "${REPOS[@]}"; do
      [[ "${entry%%|*}" == "$SELECT" ]] && SELECTED+=("$entry")
    done
    [[ ${#SELECTED[@]} -gt 0 ]] || die "Unknown model '$SELECT'. Use: qwen3-4b qwen2.5-3b llama3.2-3b gemma3-4b all"
  fi

  # Prefer the modern `hf` / classic `huggingface-cli` downloader: it fetches
  # only the Q4_K_M file instead of every quant in the repo.
  HF_CMD=""
  if command -v hf >/dev/null 2>&1; then HF_CMD="hf"
  elif command -v huggingface-cli >/dev/null 2>&1; then HF_CMD="huggingface-cli"
  fi

  for entry in "${SELECTED[@]}"; do
    NAME="${entry%%|*}"
    REPO="${entry##*|}"
    DEST="models/${NAME}"
    if [[ -n "$HF_CMD" ]]; then
      info "Downloading ${REPO} (Q4_K_M only) → ${DEST}/ …"
      if [[ "$HF_CMD" == "hf" ]]; then
        hf download "$REPO" --include "*Q4_K_M*" --local-dir "$DEST"
      else
        huggingface-cli download "$REPO" --include "*Q4_K_M*" --local-dir "$DEST"
      fi
    else
      # Fallback: sparse git clone (requires git-lfs: https://git-lfs.com)
      command -v git-lfs >/dev/null 2>&1 ||
        die "Install git-lfs (https://git-lfs.com) or: pip install -U 'huggingface_hub[cli]'"
      info "Cloning ${REPO} (Q4_K_M only) → ${DEST}/ …"
      GIT_LFS_SKIP_SMUDGE=1 git clone "https://huggingface.co/${REPO}" "$DEST"
      (cd "$DEST" && git lfs pull --include="*Q4_K_M*")
    fi
    info "Saved in ${DEST}/ — run it with Ollama or llama.cpp"
  done

  info "All done. Weights stay in ./models/ (gitignored — never committed)."
  exit 0
fi

die "Unknown mode '$MODE'. Usage: $0 [ollama [tag] | hf [qwen3-4b|qwen2.5-3b|llama3.2-3b|gemma3-4b|all]]"
