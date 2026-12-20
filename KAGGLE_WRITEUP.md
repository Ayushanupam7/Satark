# Satark — AI Scam Shield for India

**Subtitle:** A multilingual AI agent that spots digital fraud across screenshots, voice notes, and regional chats before the money moves.

**Track:** _[Select the matching track on Kaggle before submitting]_  
**GitHub Repository:** https://github.com/Ayushanupam7/satark-ai-scam-shield  
**Live Project Link:** _[Paste live Cloud Run / Vercel / Firebase URL]_  
**Public Demo Video:** _[Paste public YouTube / Drive demo video URL]_

---

## 1. The Problem

Digital fraud in India is no longer confined to broken-English emails. According to MHA/NCRP figures, Indians reported losing **₹22,495 crore to cyber fraud in 2025**. Modern scams exploit trust, urgency, and regional languages inside everyday channels:

- **Digital Arrest extortion** over video/voice calls impersonating CBI, Police, or Customs officers.
- **Malicious `.apk` files** disguised as electricity bills, wedding invites, or government updates.
- **Phishing & UPI Collect traps** hidden inside festival greeting links, OTT renewal emails, and fake KYC SMS alerts.
- **Mule account networks** laundering stolen funds across states within minutes.

When a citizen receives a suspicious screenshot or voice note, they rarely know *who to ask*, *whether it is safe*, or *what to do in the critical "Golden Hour"* if money has already moved.

---

## 2. Our Solution: Satark

**Satark** ("alert / vigilant") is a fast, mobile-responsive, multilingual AI web app designed specifically for Indian citizens. Instead of burying users in technical jargon, Satark guides them through a calm four-step flow:

1. **Share:** Upload a screenshot (drag-and-drop or `Ctrl+V` paste), upload or record a voice note directly in the browser, or paste any SMS/WhatsApp message or link.
2. **Analyse:** Satark inspects multimodal cues—visual layout, urgency language, phishing domains, `.apk` indicators, and coercion scripts—with an optional **Privacy Mode** that masks sensitive details on-device first.
3. **Verdict:** Users get a clear risk level (`SAFE`, `SUSPICIOUS`, or `HIGH RISK SCAM`), a 0–100 risk score, specific red flags, and a plain-language explanation in **6 Indian languages** (English, Hindi, Marathi, Tamil, Telugu, and Bengali) with one-tap **Listen to Verdict** voice narration.
4. **Act:** Satark provides immediate protective steps, a one-tap **Warn Family on WhatsApp** alert generator, and a ready-to-submit **1930 / cybercrime.gov.in complaint draft** auto-filled with the detected evidence and optional user details.

---

## 3. Key Features Built

### A. Multimodal Scam Command Center
- Supports **Screenshots**, **Voice Notes / Live Mic Recording**, and **Text / Links** in one distraction-free modal.
- Includes one-click demo scenarios and live **Recent Scans** history stored locally in the browser.
- Built-in **Privacy Mode (On-Device Redaction)** masks Indian phone numbers, OTP codes, UPI IDs, and bank account numbers with `[REDACTED]` locally *before* sending text for cloud analysis.

### B. Live Scam Alerts in India & AI Briefings
- Connects to real-time Indian cyber-fraud news feeds (`GET /api/alerts`) with category filters (`Digital Arrest`, `Phishing Links`, `Fake APKs`, `Mule/UPI`) and curated offline fallback.
- Clicking any headline opens a concise **News Briefing Modal** (`POST /api/news-brief`) breaking the story into four scannable sections: **In Short**, **Cause & Scam Mechanism**, **What NOT To Do**, and **What To Do (Prevention)**, plus a direct button to test a similar scam in the analyzer.

### C. Golden Hour Emergency Rescue Mode
- For citizens who have **already lost money**, Satark opens an urgent rescue workflow highlighting India's **1930 Helpline** Golden Hour window.
- Includes direct fraud-freeze numbers for **10 major Indian banks and UPI apps** (SBI, HDFC, ICICI, Axis, PNB, Kotak, PhonePe, Google Pay, Paytm, BHIM), an interactive evidence checklist (12-digit UTR ID, debit SMS screenshot, scammer handle), and an instant pre-filled 1930 complaint draft.

### D. Trust, Accessibility & Family Protection
- **Zero OTPs / PINs stored** — all scan history and optional account drafts remain client-side by default, with clear official links (`1930`, `cybercrime.gov.in`, `Chakshu`, `RBI Sachet`).
- **Dark & Light Mode** with smooth circular view transitions and full mobile responsiveness across phones, tablets, and desktops.
- **1-Click WhatsApp Family Warning** helps users protect parents and relatives from trending scams.

---

## 4. Technical Architecture

- **Frontend:** Next.js 15 (App Router, React 19 JavaScript), Tailwind CSS v4, Framer Motion, Lucide React.
- **AI Analysis Engine:** Powered by the **Google Gemini API** (`@google/genai`) returning strict structured JSON (`risk_level`, `risk_score`, `scam_type`, `plain_reason`, `red_flags`, `next_steps`, `helpline`, `complaint_draft`).
- **Reliability & Multi-Model Fallback:** Backend API routes (`/api/analyze` and `/api/news-brief`) implement an automatic multi-model fallback chain (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen`) to handle transient `503`/`429` spikes gracefully, with a local heuristic demo fallback if no API key is configured.
- **Voice Synthesis:** Browser Web Speech API (`speechSynthesis`) speaks verdicts aloud in the user's chosen Indian language without extra server latency.
- **Deployment Ready:** Configured with Next.js `output: "standalone"`, a multi-stage `Dockerfile`, `/api/health` endpoint, and `firestore.rules` for seamless deployment on **Google Cloud Run** (`asia-south1`, Mumbai).

---

## 5. Impact & What's Next

Satark addresses the gap between **knowing a message feels "off"** and **taking fast, safe, evidence-backed action**. By combining multimodal Gemini understanding, local PII redaction, regional-language audio warnings, and Golden Hour rescue tooling, Satark empowers everyday users—especially first-time digital payment users and senior citizens—to stop fraud before money leaves their account.

**Planned Next Steps:**
- Connect persistent **Cloud Firestore** + **Firebase Authentication** for cross-device saved 1930 complaint drafts and anonymized scam-trend heatmaps.
- Add **Gemini Live API** for real-time voice guidance during suspected Digital Arrest calls.
- Integrate **Google Safe Browsing API** for real-time URL reputation scoring alongside multimodal inspection.
- Package as an installable **PWA / Android wrapper** with native Android Share-Sheet integration so users can share any suspicious WhatsApp message directly into Satark.

---

*Built with care for Gemini 4 Sprints — Pune Edition (AI for India).*
