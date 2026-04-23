# CopyBrain v2 — OpenRouter Edition

AI copywriting system powered by OpenRouter's free models.
Covers 13 formulas, 14 copy types, scores and critiques every output.

---

## ⚠️ IMPORTANT — Regenerate Your API Key

If you shared your OpenRouter API key anywhere publicly, regenerate it immediately:
1. Go to https://openrouter.ai/keys
2. Delete the exposed key
3. Create a new one
4. Use the new key in Step 3 below

---

## Deploy to Netlify

### Step 1 — Get Your OpenRouter API Key
1. Go to https://openrouter.ai and sign up (free)
2. Go to https://openrouter.ai/keys
3. Click "Create Key" — copy it

### Step 2 — Push to GitHub
1. Create a GitHub account at https://github.com (free)
2. Create a new repository called "copybrain"
3. Drag and drop all files from this folder into the repo on GitHub

### Step 3 — Deploy on Netlify
1. Go to https://app.netlify.com (free account)
2. Click "Add new site" → "Import an existing project" → GitHub
3. Select your copybrain repo
4. Netlify auto-detects settings from netlify.toml
5. Click "Deploy site"

### Step 4 — Add Your API Key (Critical)
1. In Netlify: Site configuration → Environment variables
2. Add variable: Key = `OPENROUTER_API_KEY`, Value = your key from Step 1
3. Save → Deploys → Trigger deploy → Deploy site

Done. Your site is live.

---

## Free Models Available

| Model | Strengths |
|-------|-----------|
| google/gemini-2.0-flash-exp:free | Best overall — recommended |
| deepseek/deepseek-chat:free | Strong reasoning and structure |
| meta-llama/llama-3.3-70b-instruct:free | Creative and fluid |
| qwen/qwen-2.5-72b-instruct:free | Detailed, thorough output |
| mistralai/mistral-7b-instruct:free | Fast, lean, efficient |

---

## Run Locally

```bash
npm install
npm install -g netlify-cli
netlify dev
```

Add your key to a `.env` file:
```
OPENROUTER_API_KEY=sk-or-v1-your-key-here
```

---

## What It Does

- Reads your brief and auto-picks the best copy formula
- Writes human-sounding copy across 14 formats
- Scores output out of 100 across 5 dimensions
- Gives an honest critique and 3 improvement tips
- Model selector — switch between 5 free models instantly
