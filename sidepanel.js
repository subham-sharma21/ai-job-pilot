// Side Panel Logic for JobCopilot AI

const DEFAULT_RESUME = `# John Doe | AI / ML Engineer
Email: john.doe@email.com | Portfolio: github.com/johndoe | LinkedIn: linkedin.com/in/johndoe

## PROFESSIONAL SUMMARY
AI Engineer with 1.5 years experience designing production-grade LLM applications, RAG pipelines, and agentic workflows. Proven track record reducing inference latency by 45% and optimizing vector retrieval faithfulness to 92%.

## TECHNICAL SKILLS
- Languages & Frameworks: Python, FastAPI, PyTorch, LangChain, LangGraph, LlamaIndex, Transformers
- Vector Databases & Retrieval: Qdrant, ChromaDB, PGVector, Hybrid Search (BM25 + Dense), BGE-Reranker
- LLM Ops & Evaluation: Ragas, TruLens, Langfuse, LiteLLM, Ollama, vLLM, QLoRA (Unsloth)
- Cloud & Infrastructure: Docker, Kubernetes, AWS (EC2, S3), GitHub Actions, Redis, PostgreSQL

## EXPERIENCE
### AI Engineer | NeuralScale Technologies (2025 - Present)
- Architected enterprise Hybrid RAG pipeline across 50k+ technical documents using Qdrant and BGE cross-encoder reranking, increasing retrieval accuracy by 32%.
- Integrated Ragas evaluation framework directly into CI/CD pipeline, catching prompt regressions and hallucination spikes before production deployments.
- Deployed local self-hosted open-source LLMs (Qwen 2.5, Llama 3) via vLLM with 4-bit AWQ quantization, reducing API spend by $1,800/month.
- Built asynchronous FastAPI microservices with Redis semantic caching, achieving sub-250ms p95 response times.

### Junior Machine Learning Engineer | DataCraft Labs (2024 - 2025)
- Developed automated data cleaning and synthetic instruction generation pipelines using Distilabel.
- Created internal multi-agent code review bot utilizing LangGraph and AST parsing, cutting manual PR review time by 40%.
- Fine-tuned 3B parameter models on internal schemas using QLoRA, achieving 98% JSON schema adherence.

## PROJECTS
- Codebase GraphRAG: Tree-sitter AST parser combined with vector search for cross-file dependency QA.
- Low-Latency Voice Agent: End-to-end full duplex voice bot with WebSocket streaming and Kokoro TTS under 550ms glass-to-glass latency.
`;

const TECH_KEYWORDS = [
  "python", "pytorch", "langchain", "langgraph", "llamaindex", "qdrant",
  "chroma", "vector db", "rag", "fine-tuning", "lora", "qlora", "fastapi",
  "docker", "kubernetes", "aws", "gcp", "azure", "postgresql", "sql",
  "duckdb", "ollama", "hugging face", "transformers", "nlp", "computer vision",
  "git", "ci/cd", "react", "typescript", "whisper", "ragas", "redis",
  "vllm", "ast", "unsloth", "agent", "agents", "evaluation", "prompt engineering"
];

const DEFAULT_MODELS = {
  groq: [
    { id: "openai/gpt-oss-120b", name: "GPT OSS 120B (Groq Recommended)" },
    { id: "openai/gpt-oss-20b", name: "GPT OSS 20B (Groq Fast)" },
    { id: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B (Groq)" },
    { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B (Meta on Groq)" }
  ],
  gemini: [
    { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash (Fastest, High Reasoning)" },
    { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash (General Purpose)" }
  ]
};

const PROVIDER_CONFIG = {
  groq: {
    name: "Groq Cloud",
    label: "Groq API Key (starts with gsk_...)",
    linkText: "Get Free Groq Key →",
    linkUrl: "https://console.groq.com/keys",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    modelsUrl: "https://api.groq.com/openai/v1/models",
    fallbackModel: "openai/gpt-oss-120b"
  },
  gemini: {
    name: "Google Gemini",
    label: "Google AI Studio Key (starts with AIza...)",
    linkText: "Get Free Gemini Key →",
    linkUrl: "https://aistudio.google.com/apikey",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    modelsUrl: null,
    fallbackModel: "gemini-2.0-flash"
  }
};

// DOM Elements
const elements = {
  tabBtns: document.querySelectorAll(".tab-btn"),
  tabPanes: document.querySelectorAll(".tab-pane"),
  modelPill: document.getElementById("modelPill"),

  // Generate Tab
  btnAutoDetect: document.getElementById("btnAutoDetect"),
  btnClipboardPaste: document.getElementById("btnClipboardPaste"),
  detectStatus: document.getElementById("detectStatus"),
  companyName: document.getElementById("companyName"),
  jobTitle: document.getElementById("jobTitle"),
  jobDescription: document.getElementById("jobDescription"),
  jdCharCount: document.getElementById("jdCharCount"),
  gapAnalysisContainer: document.getElementById("gapAnalysisContainer"),
  matchScoreBadge: document.getElementById("matchScoreBadge"),
  matchedKeywords: document.getElementById("matchedKeywords"),
  missingKeywords: document.getElementById("missingKeywords"),
  toneSelect: document.getElementById("toneSelect"),
  lengthSelect: document.getElementById("lengthSelect"),
  customInstructions: document.getElementById("customInstructions"),
  btnGenerate: document.getElementById("btnGenerate"),
  outputContainer: document.getElementById("outputContainer"),
  wordCountBadge: document.getElementById("wordCountBadge"),
  btnCopy: document.getElementById("btnCopy"),
  btnAutoPaste: document.getElementById("btnAutoPaste"),
  btnSaveToTracker: document.getElementById("btnSaveToTracker"),
  actionFeedback: document.getElementById("actionFeedback"),

  // Profile Tab
  candidateName: document.getElementById("candidateName"),
  candidateEmail: document.getElementById("candidateEmail"),
  candidatePortfolio: document.getElementById("candidatePortfolio"),
  masterResume: document.getElementById("masterResume"),
  btnSaveProfile: document.getElementById("btnSaveProfile"),
  profileSavedToast: document.getElementById("profileSavedToast"),

  // Tracker Tab
  trackerCount: document.getElementById("trackerCount"),
  trackerList: document.getElementById("trackerList"),
  btnExportCSV: document.getElementById("btnExportCSV"),
  btnClearTracker: document.getElementById("btnClearTracker"),

  // Settings Tab
  providerSelect: document.getElementById("providerSelect"),
  apiKeyLabel: document.getElementById("apiKeyLabel"),
  apiKeyLink: document.getElementById("apiKeyLink"),
  apiKey: document.getElementById("apiKey"),
  keyDiagnosis: document.getElementById("keyDiagnosis"),
  modelSelect: document.getElementById("modelSelect"),
  modelRefreshNotice: document.getElementById("modelRefreshNotice"),
  btnSaveSettings: document.getElementById("btnSaveSettings"),
  btnTestKey: document.getElementById("btnTestKey"),
  settingsSavedToast: document.getElementById("settingsSavedToast"),
  testKeyStatus: document.getElementById("testKeyStatus")
};

// Initialize Extension
document.addEventListener("DOMContentLoaded", async () => {
  setupTabs();
  await loadUserData();
  setupEventListeners();
});

function setupTabs() {
  elements.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      elements.tabBtns.forEach((b) => b.classList.remove("active"));
      elements.tabPanes.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      const targetId = btn.getAttribute("data-tab");
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add("active");
    });
  });
}

async function loadUserData() {
  const data = await chrome.storage.local.get([
    "selectedProvider",
    "groqApiKey",
    "geminiApiKey",
    "selectedModel",
    "candidateName",
    "candidateEmail",
    "candidatePortfolio",
    "masterResume",
    "applications"
  ]);

  const provider = data.selectedProvider || "groq";
  elements.providerSelect.value = provider;
  updateProviderUI(provider);

  if (provider === "groq") {
    elements.apiKey.value = data.groqApiKey || "";
  } else {
    elements.apiKey.value = data.geminiApiKey || "";
  }

  diagnoseKey(elements.apiKey.value, provider);

  // AUTO-FIX: If stored model is the deprecated llama-3.1-8b-instant, purge it immediately
  let activeModel = data.selectedModel;
  if (!activeModel || activeModel.includes("8b-instant") || activeModel.includes("3.1-8b")) {
    activeModel = PROVIDER_CONFIG[provider].fallbackModel;
    await chrome.storage.local.set({ selectedModel: activeModel });
  }

  // Ensure activeModel exists in select options
  if (![...elements.modelSelect.options].some((o) => o.value === activeModel)) {
    const opt = document.createElement("option");
    opt.value = activeModel;
    opt.innerText = activeModel;
    elements.modelSelect.appendChild(opt);
  }
  elements.modelSelect.value = activeModel;
  updateModelPill(activeModel);

  elements.candidateName.value = data.candidateName || "John Doe";
  elements.candidateEmail.value = data.candidateEmail || "john.doe@email.com";
  elements.candidatePortfolio.value = data.candidatePortfolio || "github.com/johndoe";
  elements.masterResume.value = data.masterResume || DEFAULT_RESUME;

  if (!data.masterResume) {
    chrome.storage.local.set({
      masterResume: DEFAULT_RESUME,
      candidateName: "John Doe",
      candidateEmail: "john.doe@email.com",
      candidatePortfolio: "github.com/johndoe"
    });
  }

  renderTracker(data.applications || []);
}

function updateProviderUI(providerKey) {
  const conf = PROVIDER_CONFIG[providerKey] || PROVIDER_CONFIG.groq;
  elements.apiKeyLabel.innerText = conf.label;
  elements.apiKeyLink.innerText = conf.linkText;
  elements.apiKeyLink.href = conf.linkUrl;
  elements.apiKey.placeholder = providerKey === "groq" ? "gsk_..." : "AIza...";

  const models = DEFAULT_MODELS[providerKey] || DEFAULT_MODELS.groq;
  elements.modelSelect.innerHTML = models.map((m) =>
    `<option value="${m.id}">${m.name}</option>`
  ).join("");
}

function updateModelPill(modelName) {
  if (!modelName) {
    elements.modelPill.innerText = "Ready";
    return;
  }
  const parts = modelName.split("/");
  const base = parts[parts.length - 1];
  elements.modelPill.innerText = base.length > 16 ? base.slice(0, 14) + ".." : base;
}

function diagnoseKey(key, provider) {
  const trimmed = (key || "").trim();
  if (!trimmed) {
    elements.keyDiagnosis.innerHTML = "";
    return;
  }

  if (trimmed.startsWith("xai-")) {
    elements.keyDiagnosis.innerHTML = `<span style="color: var(--accent-red)">⚠️ This is an xAI (Grok) key. Groq keys start with 'gsk_'. Get a free Groq key from <a href="https://console.groq.com/keys" target="_blank" style="color:#a5b4fc">console.groq.com</a></span>`;
    return;
  }

  if (provider === "groq") {
    if (!trimmed.startsWith("gsk_")) {
      elements.keyDiagnosis.innerHTML = `<span style="color: var(--accent-amber)">⚠️ Groq keys usually start with 'gsk_'. Verify your key at console.groq.com/keys</span>`;
      return;
    }
  } else if (provider === "gemini") {
    if (!trimmed.startsWith("AIza")) {
      elements.keyDiagnosis.innerHTML = `<span style="color: var(--accent-amber)">⚠️ Gemini keys usually start with 'AIza'. Verify your key at aistudio.google.com</span>`;
      return;
    }
  }

  elements.keyDiagnosis.innerHTML = `<span style="color: var(--accent-green)">✓ Key format looks valid</span>`;
}

function setupEventListeners() {
  elements.providerSelect.addEventListener("change", async () => {
    const provider = elements.providerSelect.value;
    updateProviderUI(provider);
    const data = await chrome.storage.local.get(["groqApiKey", "geminiApiKey"]);
    elements.apiKey.value = provider === "groq" ? (data.groqApiKey || "") : (data.geminiApiKey || "");
    diagnoseKey(elements.apiKey.value, provider);
    updateModelPill(elements.modelSelect.value);
  });

  elements.apiKey.addEventListener("input", () => {
    diagnoseKey(elements.apiKey.value, elements.providerSelect.value);
  });

  elements.modelSelect.addEventListener("change", () => {
    updateModelPill(elements.modelSelect.value);
  });

  elements.jobDescription.addEventListener("input", () => {
    const text = elements.jobDescription.value;
    elements.jdCharCount.innerText = `${text.length} chars`;
    runKeywordGapAnalysis(text, elements.masterResume.value);
  });

  elements.btnAutoDetect.addEventListener("click", handleAutoDetect);
  elements.btnClipboardPaste.addEventListener("click", handleSmartPasteFromClipboard);
  elements.btnGenerate.addEventListener("click", handleGenerate);
  elements.btnCopy.addEventListener("click", handleCopy);
  elements.btnAutoPaste.addEventListener("click", handleAutoPaste);
  elements.btnSaveToTracker.addEventListener("click", handleSaveToTracker);

  elements.btnSaveProfile.addEventListener("click", async () => {
    await chrome.storage.local.set({
      candidateName: elements.candidateName.value.trim(),
      candidateEmail: elements.candidateEmail.value.trim(),
      candidatePortfolio: elements.candidatePortfolio.value.trim(),
      masterResume: elements.masterResume.value.trim()
    });
    showToast(elements.profileSavedToast);
    runKeywordGapAnalysis(elements.jobDescription.value, elements.masterResume.value);
  });

  elements.btnSaveSettings.addEventListener("click", async () => {
    const provider = elements.providerSelect.value;
    const key = elements.apiKey.value.trim();
    const model = elements.modelSelect.value;

    const payload = {
      selectedProvider: provider,
      selectedModel: model
    };

    if (provider === "groq") payload.groqApiKey = key;
    else payload.geminiApiKey = key;

    await chrome.storage.local.set(payload);
    updateModelPill(model);
    showToast(elements.settingsSavedToast);
  });

  elements.btnTestKey.addEventListener("click", handleTestAndSyncModels);

  elements.btnExportCSV.addEventListener("click", exportTrackerCSV);
  elements.btnClearTracker.addEventListener("click", async () => {
    if (confirm("Clear all application history?")) {
      await chrome.storage.local.set({ applications: [] });
      renderTracker([]);
    }
  });

  elements.outputContainer.addEventListener("input", updateWordCount);
}

// Fetch live active models from Groq API
async function fetchActiveGroqModels(key) {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { "Authorization": `Bearer ${key}` }
    });
    if (res.ok) {
      const json = await res.json();
      return (json.data || [])
        .map((m) => m.id)
        .filter((id) => id && !id.includes("whisper") && !id.includes("guard"));
    }
  } catch (e) {
    console.warn("Failed to fetch models from API:", e);
  }
  return [];
}

// Test & Sync Models
async function handleTestAndSyncModels() {
  const provider = elements.providerSelect.value;
  const key = elements.apiKey.value.trim();

  if (!key) {
    elements.testKeyStatus.innerText = "Please enter an API key first!";
    elements.testKeyStatus.style.color = "var(--accent-red)";
    return;
  }

  elements.testKeyStatus.innerText = "Syncing available models from API...";
  elements.testKeyStatus.style.color = "var(--text-secondary)";

  const conf = PROVIDER_CONFIG[provider];

  if (provider === "groq") {
    const activeModels = await fetchActiveGroqModels(key);
    if (activeModels.length > 0) {
      elements.modelSelect.innerHTML = activeModels.map((id) =>
        `<option value="${id}">${id}</option>`
      ).join("");
      elements.modelRefreshNotice.innerText = `${activeModels.length} models synced`;
    }
  }

  const chosenModel = elements.modelSelect.value;
  elements.testKeyStatus.innerText = `Testing ${chosenModel}...`;
  const startTime = Date.now();

  try {
    const res = await fetch(conf.endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: chosenModel,
        messages: [{ role: "user", content: "Reply with the single word 'OK'." }],
        max_tokens: 5,
        temperature: 0.1
      })
    });

    const elapsed = Date.now() - startTime;

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || "OK";

    await chrome.storage.local.set({
      selectedProvider: provider,
      selectedModel: chosenModel,
      [provider === "groq" ? "groqApiKey" : "geminiApiKey"]: key
    });
    updateModelPill(chosenModel);

    elements.testKeyStatus.innerText = `✅ Connected! (${chosenModel} responded in ${elapsed}ms: "${reply}")`;
    elements.testKeyStatus.style.color = "var(--accent-green)";
  } catch (err) {
    elements.testKeyStatus.innerText = `❌ Error: ${err.message}`;
    elements.testKeyStatus.style.color = "var(--accent-red)";
  }
}

// Active Tab Helper
async function getActiveBrowsingTab() {
  let tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (tabs && tabs.length > 0 && tabs[0].id) {
    return tabs[0];
  }
  tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tabs && tabs.length > 0 && tabs[0].id) {
    return tabs[0];
  }
  return null;
}

// Auto-Detect logic
async function handleAutoDetect() {
  setDetectStatus("Scanning tab...", "var(--text-secondary)");

  try {
    const tab = await getActiveBrowsingTab();
    if (!tab || !tab.id) {
      setDetectStatus("No active browser tab found.", "var(--accent-red)");
      return;
    }

    if (tab.url && (tab.url.startsWith("chrome://") || tab.url.startsWith("edge://") || tab.url.startsWith("about:") || tab.url.includes("chromewebstore.google.com"))) {
      setDetectStatus("Internal browser page. Please switch to a job posting tab.", "var(--accent-amber)");
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: scrapeJobFromPageContext
    });

    if (results && results[0] && results[0].result) {
      populateExtractedData(results[0].result);
    } else {
      setDetectStatus("No text found. Highlight text on page or use 'Smart Paste'!", "var(--accent-amber)");
    }
  } catch (err) {
    console.error("JobCopilot Detection Error:", err);
    setDetectStatus(`Error: ${err.message}`, "var(--accent-red)");
  }
}

function scrapeJobFromPageContext() {
  const isSpinner = !!document.querySelector('.css-fl1se0, .styles_component__YafBz, #turnstile_widget');
  const userSelection = window.getSelection ? window.getSelection().toString().trim() : "";

  const nextDataEl = document.getElementById("__NEXT_DATA__");
  let apolloJob = null;
  if (nextDataEl) {
    try {
      const nextData = JSON.parse(nextDataEl.textContent);
      const apollo = nextData?.props?.pageProps?.apolloState?.data;
      if (apollo) {
        for (const key of Object.keys(apollo)) {
          if (key.startsWith("JobListing:") || apollo[key].__typename === "JobListing") {
            apolloJob = apollo[key];
            if (apolloJob.startup) {
              const startupKey = apolloJob.startup.__ref;
              if (startupKey && apollo[startupKey]) {
                apolloJob.companyName = apollo[startupKey].name || apollo[startupKey].highlightName;
              }
            }
            break;
          }
        }
      }
    } catch (e) {}
  }

  const modalEl = document.querySelector('div[role="dialog"], [data-test="JobListingDetail"], div[class*="styles_modal"], div[class*="styles_drawer"]');
  const contentPane = document.querySelector('div[class*="styles_content"]');

  let company = "";
  let role = "";
  let description = userSelection;

  if (apolloJob) {
    if (apolloJob.title) role = apolloJob.title;
    if (apolloJob.companyName) company = apolloJob.companyName;
    if (!description && apolloJob.description) description = apolloJob.description;
  }

  if (!role) {
    const roleEl = (modalEl || document).querySelector('[data-test="JobTitle"], [class*="styles_title"], [class*="styles_jobTitle"], [class*="JobListing_title"], .job-details-jobs-unified-top-card__job-title, .app-title, .posting-headline h2, h1');
    if (roleEl) role = roleEl.innerText.trim();
  }

  if (!company) {
    const compEl = (modalEl || document).querySelector('[data-test="StartupName"], [class*="styles_startupName"], [class*="styles_company"], .job-details-jobs-unified-top-card__company-name, .company-name, h2');
    if (compEl) company = compEl.innerText.trim();
  }

  if (!description) {
    const descEl = (modalEl || contentPane || document).querySelector('[data-test="JobDescription"], [class*="styles_description"], [class*="styles_jobDescription"], #job-details, .jobs-description__content, #content, .section-wrapper, article, main');
    if (descEl) description = descEl.innerText.trim();
  }

  if (!company || !role) {
    const docTitle = document.title || "";
    const match = docTitle.match(/^([^|•\-–—]+)\s+(?:at|@|hiring for)\s+([^|•\-–—]+)/i) ||
                  docTitle.match(/^([^|•\-–—]+)\s*[-|–—]\s*([^|•\-–—]+)/);
    if (match) {
      if (!role) role = match[1].trim();
      if (!company) company = match[2].trim();
    }
  }

  return {
    isLoading: isSpinner && !role && !description,
    company: (company || "").replace(/\s+/g, " ").trim(),
    role: (role || "").replace(/\s+/g, " ").trim(),
    description: (description || "").replace(/\s+/g, " ").trim().slice(0, 6000)
  };
}

function populateExtractedData(data) {
  const { isLoading, company, role, description } = data;

  if (isLoading) {
    setDetectStatus("Wellfound is still loading or you haven't clicked a job card. Click a job card on the left first!", "var(--accent-amber)");
    return;
  }

  let found = false;

  if (company && company !== "Hiring Team" && company !== "Wellfound") {
    elements.companyName.value = company;
    found = true;
  }
  if (role && role !== "Target Role" && role !== "Startup Jobs") {
    elements.jobTitle.value = role;
    found = true;
  }
  if (description && description.length > 20) {
    elements.jobDescription.value = description;
    elements.jdCharCount.innerText = `${description.length} chars`;
    runKeywordGapAnalysis(description, elements.masterResume.value);
    found = true;
  }

  if (found) {
    setDetectStatus(`Detected: ${elements.companyName.value || "Company"} - ${elements.jobTitle.value || "Role"}`, "var(--accent-green)");
  } else {
    setDetectStatus("You are on the general search feed. Click a specific job card on the page to open its details!", "var(--accent-amber)");
  }

  setTimeout(() => {
    if (elements.detectStatus.innerText.includes("Detected:")) {
      elements.detectStatus.innerText = "";
    }
  }, 5000);
}

// Smart Paste from Clipboard
async function handleSmartPasteFromClipboard() {
  try {
    const clipText = await navigator.clipboard.readText();
    if (!clipText || clipText.trim().length < 20) {
      setDetectStatus("Clipboard empty. Copy job description first (Ctrl+C)!", "var(--accent-amber)");
      return;
    }

    const cleaned = clipText.trim();
    const lines = cleaned.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);

    let detectedRole = "";
    let detectedCompany = "";
    let jdStartIndex = 0;

    const firstLine = lines[0] || "";
    const match = firstLine.match(/^([^|•\-–—@]+)\s+(?:at|@|is hiring a|is hiring)\s+([^|•\-–—]+)/i) ||
                  firstLine.match(/^([^|•\-–—]+)\s*[-|–—]\s*([^|•\-–—]+)/);

    if (match) {
      detectedRole = match[1].trim();
      detectedCompany = match[2].trim();
      jdStartIndex = 1;
    } else if (lines.length > 2 && lines[0].length < 60 && lines[1].length < 60) {
      detectedRole = lines[0];
      detectedCompany = lines[1];
      jdStartIndex = 2;
    }

    if (detectedRole && (!elements.jobTitle.value || elements.jobTitle.value === "AI Engineer")) {
      elements.jobTitle.value = detectedRole;
    }
    if (detectedCompany && (!elements.companyName.value || elements.companyName.value === "TrueFoundry")) {
      elements.companyName.value = detectedCompany;
    }

    const jdText = lines.slice(jdStartIndex).join("\n\n") || cleaned;
    elements.jobDescription.value = jdText;
    elements.jdCharCount.innerText = `${jdText.length} chars`;
    runKeywordGapAnalysis(jdText, elements.masterResume.value);

    setDetectStatus(`Pasted from clipboard (${jdText.length} chars)! Ready to generate.`, "var(--accent-green)");
    setTimeout(() => { elements.detectStatus.innerText = ""; }, 4000);
  } catch (err) {
    setDetectStatus("Clipboard permission denied. Please paste manually into the box.", "var(--accent-amber)");
  }
}

function setDetectStatus(msg, color) {
  elements.detectStatus.innerText = msg;
  elements.detectStatus.style.color = color;
}

// Keyword & Gap Analysis
function runKeywordGapAnalysis(jdText, resumeText) {
  if (!jdText || jdText.length < 50) {
    elements.gapAnalysisContainer.classList.add("hidden");
    return;
  }

  const jdLower = jdText.toLowerCase();
  const resumeLower = (resumeText || "").toLowerCase();

  const jdKeywords = TECH_KEYWORDS.filter((kw) => {
    const regex = new RegExp(`\\b${kw}\\b`, "i");
    return regex.test(jdLower);
  });

  if (jdKeywords.length === 0) {
    elements.gapAnalysisContainer.classList.add("hidden");
    return;
  }

  const matched = [];
  const missing = [];

  jdKeywords.forEach((kw) => {
    const regex = new RegExp(`\\b${kw}\\b`, "i");
    if (regex.test(resumeLower)) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  });

  const score = Math.round((matched.length / jdKeywords.length) * 100);
  elements.matchScoreBadge.innerText = `${score}% Skill Match`;
  elements.matchScoreBadge.style.color = score > 70 ? "var(--accent-green)" : "var(--accent-amber)";

  elements.matchedKeywords.innerHTML = matched.map(
    (kw) => `<span class="tag tag-matched">✓ ${kw}</span>`
  ).join("");

  elements.missingKeywords.innerHTML = missing.map(
    (kw) => `<span class="tag tag-missing">✕ ${kw}</span>`
  ).join("");

  elements.gapAnalysisContainer.classList.remove("hidden");
}

// Human Text Sanitizer - Strips all AI formatting artifacts (*, _, `, #, bullet marks)
function sanitizeHumanText(text) {
  if (!text) return "";
  return text
    // Remove markdown bold/italic asterisks & underscores
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    // Remove stray asterisks or underscores around words
    .replace(/(^|\s)[*_]+([a-zA-Z0-9])/g, "$1$2")
    .replace(/([a-zA-Z0-9])[*_]+(\s|$)/g, "$1$2")
    .replace(/[*_~`]/g, "")
    // Remove markdown headers (# Title)
    .replace(/^#+\s+/gm, "")
    // Remove bullet point markers at start of lines
    .replace(/^[ \t]*[*\-•][ \t]+/gm, "")
    // Clean up artificial quotation marks around the entire letter
    .replace(/^["'\s]+|["'\s]+$/g, "")
    // Normalize clean double newlines between paragraphs
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Core Completion Invoker with Auto-Discovery Fallback
async function executeCompletionRequest(endpoint, apiKey, model, messages, stream = true) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: model,
      messages: messages,
      temperature: 0.65,
      stream: stream
    })
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    const errMsg = errJson.error?.message || `HTTP ${response.status}: ${response.statusText}`;
    const err = new Error(errMsg);
    err.status = response.status;
    err.isModelNotFound = response.status === 404 || errMsg.toLowerCase().includes("does not exist") || errMsg.toLowerCase().includes("model_not_found");
    throw err;
  }

  return response;
}

// Generate Cover Letter with Automatic Self-Healing
async function handleGenerate() {
  const store = await chrome.storage.local.get([
    "selectedProvider",
    "groqApiKey",
    "geminiApiKey",
    "selectedModel",
    "masterResume"
  ]);

  const provider = store.selectedProvider || "groq";
  const apiKey = provider === "groq" ? store.groqApiKey : store.geminiApiKey;
  let model = store.selectedModel || elements.modelSelect.value;
  const resume = store.masterResume || elements.masterResume.value;
  const conf = PROVIDER_CONFIG[provider] || PROVIDER_CONFIG.groq;

  // Purge any lingering deprecated model
  if (!model || model.includes("8b-instant") || model.includes("3.1-8b")) {
    model = conf.fallbackModel;
    await chrome.storage.local.set({ selectedModel: model });
    updateModelPill(model);
  }

  if (!apiKey) {
    alert(`Please enter your free ${conf.name} API key in the 'Settings' tab first!`);
    document.querySelector('[data-tab="tab-settings"]').click();
    return;
  }

  const company = elements.companyName.value.trim() || "the hiring team";
  const role = elements.jobTitle.value.trim() || "the position";
  const jd = elements.jobDescription.value.trim();

  if (!jd) {
    alert("Please enter, auto-detect, or paste a Job Description first.");
    return;
  }

  const tone = elements.toneSelect.value;
  const length = elements.lengthSelect.value;
  const customAngle = elements.customInstructions.value.trim();
  const candidateName = elements.candidateName.value.trim() || "Candidate";
  const candidateEmail = elements.candidateEmail.value.trim();
  const candidatePortfolio = elements.candidatePortfolio.value.trim();

  const toneMap = {
    punchy: "Direct, high signal, humble confidence, zero fluff. Sound like a senior engineer who lets metrics speak.",
    startup: "Conversational, founder-friendly, agile, candid. Sound like an early engineer who gets things built.",
    technical: "Deeply technical, focused on systems architecture, trade-offs, and throughput.",
    formal: "Respectful, clear, professional, concise."
  };

  const lengthMap = {
    short: "Short and sharp: 2 to 3 compact paragraphs, around 120-150 words total. Perfect for fast reading on Wellfound.",
    medium: "Standard note: 3 well-crafted paragraphs, around 200-240 words total.",
    detailed: "In-depth overview: 3 to 4 paragraphs, around 280-320 words total."
  };

  const systemPrompt = `You are ${candidateName}, a software and AI engineer writing a personal, first-person cover letter to the hiring team at ${company} for the ${role} position.

CRITICAL RULES:
1. THIS IS A COVER LETTER, NOT A SUMMARY:
   - NEVER summarize or explain the company to themselves. They already know what their company does. Do not describe their product at length.
   - 85% of this letter must be about YOU: your background, the real systems you built, the architectural trade-offs you made, and your concrete results from your resume.
2. ABSOLUTELY ZERO AI CLICHES:
   - NEVER use words like: "thrilled", "delve", "harness", "spearheaded", "testament", "tapestry", "in today's fast-paced world", "dynamic landscape", "moreover", "furthermore", "beacon", "catalyst", "aligns seamlessly", "deep-seated passion", "I am excited to apply", "My name is...".
   - Talk like a pragmatic, skilled human engineer speaking directly to another engineer or technical founder.
3. ZERO MARKDOWN FORMATTING:
   - NO asterisks (*), NO double asterisks (**), NO underscores (_), NO bullet points (- or •), and NO hashtags (#).
   - Use ONLY clean plain text with standard blank lines between paragraphs.
4. STRICT STRUCTURE (3 CLEAR PARAGRAPHS):
   - Start with: "Hi ${company} team,"
   - Paragraph 1 (The Pitch): Introduce your hands-on experience and state directly why your background in building [key skill from JD, e.g. production LLM pipelines / backend services] makes you an immediate fit for the ${role} role.
   - Paragraph 2 (The Proof from your Resume): Walk through a specific technical problem you solved in your past work. Cite the exact technologies (e.g. Qdrant, FastAPI, LangGraph, PyTorch) and real metrics/outcomes from your resume (e.g. latency reductions, eval accuracy, cost savings, throughput).
   - Paragraph 3 (Fit & Next Step): Briefly state what excites you about their technical stack or problem space, and invite them for a short 15-minute chat to discuss where their architecture is heading.
   - End with:
     Best,
     ${candidateName}
     ${candidateEmail ? candidateEmail : ""}${candidatePortfolio ? ` | ${candidatePortfolio}` : ""}
5. STRICT FACTUAL GROUNDING:
   - Only cite tools, metrics, numbers, and companies that are explicitly present in your resume. Never make up facts.

CANDIDATE RESUME:
${resume}
`;

  const userPrompt = `Target Company: ${company}
Target Role: ${role}
Job Description for Context (Do NOT summarize this—use it only to pick which of MY resume projects are most relevant):
${jd}
${customAngle ? `Special emphasis: ${customAngle}` : ""}

Tone: ${toneMap[tone]}
Length: ${lengthMap[length]}

Write my cover letter now. Focus on ME and MY accomplishments from my resume. Output ONLY the clean cover letter text with zero markdown characters.`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ];

  elements.btnGenerate.disabled = true;
  elements.btnGenerate.innerHTML = "<span>⏳</span> Generating...";
  elements.outputContainer.innerText = "";
  elements.wordCountBadge.innerText = "0 words";

  try {
    let response;

    try {
      response = await executeCompletionRequest(conf.endpoint, apiKey, model, messages, true);
    } catch (initialErr) {
      // If the model was retired/not found, AUTO-HEAL: query API for live models and switch immediately
      if (initialErr.isModelNotFound && provider === "groq") {
        elements.btnGenerate.innerHTML = "<span>🔄</span> Auto-switching model...";
        const activeModels = await fetchActiveGroqModels(apiKey);
        if (activeModels.length > 0) {
          model = activeModels[0]; // select top active model
          await chrome.storage.local.set({ selectedModel: model });
          updateModelPill(model);
          // Retry with the active model
          response = await executeCompletionRequest(conf.endpoint, apiKey, model, messages, true);
        } else {
          throw initialErr;
        }
      } else {
        throw initialErr;
      }
    }

    // Stream parsing with network chunk buffer
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let accumulatedText = "";
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data: ")) continue;
        const dataStr = trimmed.slice(6).trim();
        if (dataStr === "[DONE]") continue;

        try {
          const parsed = JSON.parse(dataStr);
          const token = parsed.choices?.[0]?.delta?.content || "";
          accumulatedText += token;
          elements.outputContainer.innerText = accumulatedText;
          updateWordCount();
        } catch (e) {}
      }
    }

    // Clean human polish on complete stream
    accumulatedText = sanitizeHumanText(accumulatedText);
    elements.outputContainer.innerText = accumulatedText;
    updateWordCount();

    if (!accumulatedText.trim()) {
      throw new Error("Empty streaming response. Falling back to direct mode...");
    }
  } catch (streamErr) {
    try {
      elements.btnGenerate.innerHTML = "<span>⏳</span> Retrying (Direct)...";
      const directRes = await executeCompletionRequest(conf.endpoint, apiKey, model, messages, false);
      const directData = await directRes.json();
      const text = sanitizeHumanText(directData.choices?.[0]?.message?.content || "");
      elements.outputContainer.innerText = text;
      updateWordCount();
    } catch (finalErr) {
      elements.outputContainer.innerText = `Error: ${finalErr.message}\n\nTip: Go to 'Settings' and click '🔍 Sync Models & Test' to auto-sync your account's active models!`;
    }
  } finally {
    elements.btnGenerate.disabled = false;
    elements.btnGenerate.innerHTML = "<span>✨</span> Generate Grounded Cover Letter";
  }
}

function updateWordCount() {
  const text = elements.outputContainer.innerText.trim();
  const words = text ? text.split(/\s+/).length : 0;
  elements.wordCountBadge.innerText = `${words} words`;
}

function handleCopy() {
  const text = sanitizeHumanText(elements.outputContainer.innerText.trim());
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    feedback("Copied to clipboard! 📋");
  });
}

// Auto-Paste via direct script execution
async function handleAutoPaste() {
  const text = sanitizeHumanText(elements.outputContainer.innerText.trim());
  if (!text) {
    feedback("Generate a letter first!");
    return;
  }

  try {
    const tab = await getActiveBrowsingTab();
    if (!tab || !tab.id) {
      handleCopy();
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (textToPaste) => {
        const selectors = [
          'textarea[name*="cover" i]',
          'textarea[id*="cover" i]',
          'textarea[name*="letter" i]',
          'textarea[id*="letter" i]',
          'textarea[name*="note" i]',
          'textarea[name*="pitch" i]',
          'textarea[placeholder*="cover" i]',
          'textarea[placeholder*="letter" i]',
          'textarea[placeholder*="note" i]',
          'textarea[placeholder*="pitch" i]',
          'textarea[name*="comments" i]',
          'textarea',
          '[contenteditable="true"]'
        ];

        let targetEl = null;
        const active = document.activeElement;
        if (active && (active.tagName === "TEXTAREA" || active.isContentEditable)) {
          targetEl = active;
        } else {
          for (const sel of selectors) {
            const el = document.querySelector(sel);
            if (el && (el.offsetWidth || el.offsetHeight)) {
              targetEl = el;
              break;
            }
          }
        }

        if (!targetEl) return { success: false };

        if (targetEl.isContentEditable) {
          targetEl.innerText = textToPaste;
        } else {
          targetEl.value = textToPaste;
        }

        targetEl.dispatchEvent(new Event("input", { bubbles: true }));
        targetEl.dispatchEvent(new Event("change", { bubbles: true }));
        targetEl.focus();

        const prevBorder = targetEl.style.border;
        targetEl.style.border = "2px solid #10b981";
        setTimeout(() => { targetEl.style.border = prevBorder; }, 2000);

        return { success: true };
      },
      args: [text]
    });

    if (results && results[0] && results[0].result && results[0].result.success) {
      feedback("Pasted into form! 🚀");
    } else {
      handleCopy();
      feedback("No text field found. Copied to clipboard! 📋");
    }
  } catch (e) {
    handleCopy();
  }
}

async function handleSaveToTracker() {
  const text = elements.outputContainer.innerText.trim();
  const company = elements.companyName.value.trim() || "Unknown Company";
  const role = elements.jobTitle.value.trim() || "Target Role";

  if (!text) {
    feedback("Generate a letter before saving.");
    return;
  }

  const { applications = [] } = await chrome.storage.local.get("applications");
  const newEntry = {
    id: Date.now(),
    company,
    role,
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    letter: text
  };

  applications.unshift(newEntry);
  await chrome.storage.local.set({ applications });
  renderTracker(applications);
  feedback("Saved to Tracker! 💾");
}

function renderTracker(apps) {
  elements.trackerCount.innerText = `${apps.length} logged`;

  if (apps.length === 0) {
    elements.trackerList.innerHTML = `<div class="empty-state">No saved applications yet. Generate a letter and click "Save to Tracker"!</div>`;
    return;
  }

  elements.trackerList.innerHTML = apps.map((app) => `
    <div class="tracker-item" data-id="${app.id}">
      <div class="tracker-top">
        <div>
          <span class="tracker-company">${escapeHtml(app.company)}</span>
          <span class="tracker-role"> - ${escapeHtml(app.role)}</span>
        </div>
        <span class="tracker-date">${app.date}</span>
      </div>
      <p class="tracker-body">${escapeHtml(app.letter)}</p>
      <div class="tracker-item-actions">
        <button class="btn-icon btn-sm" onclick="copyTrackerItem(${app.id})">📋 Copy</button>
        <button class="btn-icon btn-sm btn-danger" onclick="deleteTrackerItem(${app.id})">✕ Delete</button>
      </div>
    </div>
  `).join("");
}

window.copyTrackerItem = async (id) => {
  const { applications = [] } = await chrome.storage.local.get("applications");
  const item = applications.find((a) => a.id === id);
  if (item) {
    navigator.clipboard.writeText(item.letter);
    feedback("Letter copied to clipboard!");
  }
};

window.deleteTrackerItem = async (id) => {
  const { applications = [] } = await chrome.storage.local.get("applications");
  const filtered = applications.filter((a) => a.id !== id);
  await chrome.storage.local.set({ applications: filtered });
  renderTracker(filtered);
};

function exportTrackerCSV() {
  chrome.storage.local.get("applications", ({ applications = [] }) => {
    if (applications.length === 0) {
      alert("No applications to export.");
      return;
    }

    const headers = ["Company", "Role", "Date", "Cover Letter"];
    const rows = applications.map((a) => [
      `"${a.company.replace(/"/g, '""')}"`,
      `"${a.role.replace(/"/g, '""')}"`,
      `"${a.date}"`,
      `"${a.letter.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `job_applications_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
}

function feedback(msg) {
  elements.actionFeedback.innerText = msg;
  setTimeout(() => { elements.actionFeedback.innerText = ""; }, 3000);
}

function showToast(el) {
  el.classList.remove("hidden");
  setTimeout(() => { el.classList.add("hidden"); }, 2500);
}

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
