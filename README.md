# SysNet AI Interviewer — Nguyễn Viết Thành

A modern, interactive bilingual (**English + Vietnamese**) AI Interviewer and Mentor workspace built specifically for **Nguyễn Viết Thành** (System & Network Engineer at VNTT, Ho Chi Minh City).

## Key Highlights

- **Candidate-Grounded Persona:** Pre-loaded with Thành's background (VNTT multi-branch SysNet, Sunflower Media, Srithai Việt Nam, Linfox WMS Go-Live, 400+ mailbox MDaemon → Exchange Online migration, Hybrid Entra ID & Intune, AD DS/GPO, Cisco/Aruba/Ruijie/FortiGate, Kaspersky Endpoint Security, Thủ Dầu Một University, and 2026 CCNA / Microsoft Pro Admin / Linux SysAdmin / LPIC-2 certifications) — fully editable in the **Profile** tab.
- **Difficulty Progression (`Easy → Hard`):** Supports **Auto Escalate (L1 → L4)** adaptive leveling or manual selection (`L1 Foundational`, `L2 Operational & Troubleshooting`, `L3 Architecture & Migration`, `L4 High-Pressure Incident & Leadership`).
- **Bilingual Questions + Web Speech Audio:** Every question includes natural **English interview phrasing** (with Web Speech API TTS listening & speed control `0.85x / 1.0x / 1.15x`), clear **Vietnamese translation**, and toggleable **Hint / Key Points**.
- **"Không biết / Gợi ý theo hồ sơ" (Profile-Grounded Mentor Mode):** Click the prominent button or type `"không biết"`, `"giải thích"`, `"gợi ý trả lời"`, or `"explain"` to get:
  1. **Giải thích dễ hiểu:** Core concept, enterprise impact, step-by-step workflow & real CLI / PowerShell / FortiOS / Cisco / Linux commands in clear Vietnamese with accurate English terms.
  2. **Gợi ý câu trả lời dựa trên hồ sơ của tôi (EN + VI):** Strictly grounded in Nguyễn Viết Thành's verified CV facts (zero fabricated roles or projects) with English TTS shadowing.
  3. **Ý chính cần nhớ (Talking Points):** 3–4 crisp bullets for quick interview recall.
  4. **Câu hỏi kiểm tra lại nhẹ hơn (Confidence Check):** Interactive quick-check input + revealable answer before moving on.
- **Profile-Cross-Referenced Evaluation & Interview Goals:** Accepts answers in English, Vietnamese, or mixed Viet-English, cross-references your answer against your verified CV to show how to weave in real project evidence, and lets you switch **Interview Goals** (`SysNet Engineer · English Focus`, `Network / Security / M365 Deep-Dive`, `Long-Term: IT Infrastructure Manager`, `Long-Term: Head of IT / CIO Vision`) while keeping your original verified profile intact.
- **Review & Weak Topics:** Auto-saves explained and low-scoring questions (plus manual bookmarks) so you can filter and drill weak areas anytime.
- **Zero-Blocking Offline Fallback:** Immediately playable with 21 deeply crafted, domain-authentic SysNet questions, a smart bilingual heuristic evaluator, and full Tutor Mode even without an API key — and seamlessly upgrades to live Gemini or OpenAI-compatible LLMs when configured.

---

## Quick Start (Local)

### Option 1: Built-in Windows PowerShell Server (Zero Dependencies)
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\serve.ps1
```
Then open **http://localhost:4173** in your browser.

### Option 2: Direct Browser Open
Double-click `index.html` directly (works even on `file://` for offline practice & browser `localStorage` testing).

### Option 3: Vercel CLI / Node (Optional)
```bash
vercel dev
```

---

## API Key & Security Architecture

> **Important:** Never commit real API keys into a public Git repository or client bundle!

### 1. Local Testing Options
- **Settings Panel (`localStorage` override):** Open **Settings** inside the app, paste a Google Gemini (`AIza...`) or OpenAI-compatible (`sk-...`) key, and click **Test Connection**. Stored only in your local browser.
- **Local Runtime Slot:** Copy `js/local-config.example.js` to `js/local-config.js` (gitignored) or configure `NEXT_PUBLIC_INTERVIEWER_API_KEY` / `VITE_INTERVIEWER_API_KEY` in a bundler environment (wired in `js/config.js`).
- **Local Server Proxy (`.env.local`):** Copy `.env.example` to `.env.local` (gitignored) and set `INTERVIEWER_API_KEY=...`, then run `.\scripts\serve.ps1` or `vercel dev`.

### 2. Public Deployment (Vercel)
1. Deploy this repository directly to Vercel (zero build step needed; `api/interview.js` deploys automatically as a Node.js Vercel Serverless Function).
2. In **Vercel Project Settings → Environment Variables**, add:
   - `INTERVIEWER_API_KEY` (your Gemini or OpenAI-compatible API key)
   - Optional: `INTERVIEWER_PROVIDER` (`auto` | `gemini` | `openai`), `INTERVIEWER_MODEL`, `INTERVIEWER_BASE_URL`
3. On non-localhost HTTPS origins, the app automatically routes requests through **`/api/interview`** so secrets stay strictly on the server. If the server key is absent, invalid, or quota-limited, the app displays a non-blocking status badge and falls back smoothly to the built-in Mock Engine.
