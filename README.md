# ⚡ JobCopilot AI - Smart Cover Letter Assistant

> **Chrome Extension (Manifest V3 Side Panel)** designed for AI/ML engineers and tech job seekers. Auto-scrapes job descriptions on Wellfound, LinkedIn, and Greenhouse, performs real-time keyword gap analysis, streams grounded, non-hallucinatory cover letters via Groq's Llama 3.3 70B, and injects the text straight into job application forms with 1 click.

---

## 🌟 Key Features

1. **Zero-Tab-Switching Side Panel (Manifest V3):** Stays docked on the right side of the screen as you browse job postings.
2. **One-Click DOM Auto-Scraper:** Context-aware content scripts recognize Wellfound, LinkedIn, Greenhouse, and Lever page layouts to instantly grab Company, Role, and JD.
3. **Strict Resume Grounding:** Evaluates against the candidate's actual master resume. Zero hallucinated metrics, tools, or past companies.
4. **Real-Time Keyword & Gap Analysis:** Compares JD technical requirements with resume skills. Shows % match score and highlights missing skills to address.
5. **Real-Time Streaming Generation:** Uses Groq's free API (`llama-3.3-70b-versatile`) streaming tokens at ~300 tokens/sec.
6. **1-Click Form Auto-Paste:** Detects the cover letter `<textarea>` on the page, fills the text, and fires synthetic `input` and `change` events for React/Angular/Vue form bindings.
7. **Local Job Tracker:** Automatically logs applications, dates, and cover letters to local browser storage with 1-click CSV export. Zero intermediate servers or tracking.

---

## 🛠️ Architecture & Tech Stack

```
[ Active Job Board Tab ]                          [ JobCopilot Side Panel ]
  (Wellfound, LinkedIn)                             (Tailwind-style Dark UI)
          │                                                   │
          │ 1. Content Script Scrapes DOM                     │
          ├──────────────────────────────────────────────────>│
          │                                                   │ 2. Gap & Skill Matcher
          │                                                   │    (Regex Tokenizer)
          │                                                   │
          │                                                   │ 3. Streaming API Call
          │                                                   │    (Groq Llama 3.3 70B)
          │                                                   │
          │ 4. Content Script Injects into <textarea>         │
          │<──────────────────────────────────────────────────┤
          │                                                   │ 5. chrome.storage.local
          ▼                                                   ▼    (CSV Export / Tracker)
```

* **Frontend:** Manifest V3 Chrome Extension Side Panel API (`chrome.sidePanel`), HTML5, CSS3 Variables, Vanilla JS.
* **LLM Engine:** Groq Cloud API (`llama-3.3-70b-versatile`, free tier).
* **Storage:** `chrome.storage.local` (Client-side privacy; no user data leaves local machine except LLM prompts).
* **DOM Automation:** Chrome Content Scripts with synthetic event dispatchers.

---

## 🚀 How to Install & Use (30 Seconds)

### Step 1: Load into Chrome
1. Open Google Chrome and go to `chrome://extensions/`
2. Toggle on **"Developer mode"** in the top right corner.
3. Click **"Load unpacked"** in the top left.
4. Select the directory:
   ```
   C:\Users\sumit\ai-job-copilot
   ```
5. Pin **JobCopilot AI** to your Chrome toolbar.

### Step 2: Configure Free Groq API Key
1. Get a 100% free API key from [Groq Console](https://console.groq.com/keys) (takes 10 seconds).
2. Click the JobCopilot extension icon to open the Side Panel.
3. Open the **"Settings"** tab, paste your key, and click **"Save Settings"**.

### Step 3: Set Your Resume Profile
1. Go to the **"Resume"** tab in the side panel.
2. Edit or replace the pre-loaded 1.5 YoE AI Engineer resume template with your actual projects, skills, and metrics.
3. Click **"Save Profile"**.

### Step 4: Apply to Jobs at Lightning Speed
1. Go to any job listing on **Wellfound**, **LinkedIn**, or **Greenhouse**.
2. Click **"Auto-Detect Job from Current Tab"**.
3. Inspect the Match Analysis and choose your desired tone and length.
4. Click **"Generate Grounded Cover Letter"**.
5. Click **"Auto-Paste"** (or **"Copy"**) to submit!

---

## 💼 Interview Talking Points (Why This Wins 1.5 YoE AI Roles)

When showcasing this project in technical interviews:

1. **System Design & Latency Optimization:**
   * Explain how you chose Groq's LPUs over OpenAI or local Ollama to achieve sub-second first-token latency, crucial for an interactive browser extension.
2. **Preventing LLM Hallucinations (Grounding):**
   * Explain your multi-stage prompt engineering strategy: strict negative constraints (`NEVER invent facts`), context isolation, and metric citation guidelines.
3. **DOM Automation & Modern Single-Page Apps:**
   * Explain how the content script handles React/Vue controlled inputs (why simply changing `el.value` doesn't work without synthetic `InputEvent` dispatching).
4. **Token & Cost Efficiency:**
   * Discuss how pre-filtering text in the content script reduces prompt token bloat by stripping non-job boilerplate before sending to the LLM.
