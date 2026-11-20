// Content script running on job boards (Wellfound, LinkedIn, Greenhouse, Lever, Ashby, Indeed, etc.)

if (!window.hasJobCopilotListener) {
  window.hasJobCopilotListener = true;

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "EXTRACT_JOB_DETAILS") {
      try {
        const details = extractJobDetails();
        sendResponse({ success: true, data: details });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
      return true;
    }

    if (request.action === "PASTE_COVER_LETTER") {
      try {
        const result = pasteCoverLetter(request.text);
        sendResponse(result);
      } catch (err) {
        sendResponse({ success: false, message: err.message });
      }
      return true;
    }
  });
}

function extractJobDetails() {
  const host = window.location.hostname;
  let company = "";
  let role = "";
  let description = "";

  // Check if user highlighted text on page (highest priority for description)
  const userSelection = window.getSelection().toString().trim();

  // 1. Wellfound / AngelList
  if (host.includes("wellfound.com") || host.includes("angel.co")) {
    role = queryText([
      '[data-test="JobTitle"]',
      'h1',
      '[class*="styles_title"]',
      '[class*="styles_jobTitle"]',
      '[class*="header"] h1'
    ]);
    company = queryText([
      '[data-test="StartupName"]',
      '[class*="styles_startupName"]',
      '[class*="styles_company"]',
      'h2'
    ]);
    description = queryText([
      '[data-test="JobDescription"]',
      '[class*="styles_description"]',
      '[class*="styles_jobDescription"]',
      '#job-description',
      'div[class*="description"]'
    ]);
  }
  // 2. LinkedIn
  else if (host.includes("linkedin.com")) {
    role = queryText([
      '.job-details-jobs-unified-top-card__job-title',
      '.jobs-unified-top-card__job-title',
      '.t-24.job-details-jobs-unified-top-card__job-title',
      'h1'
    ]);
    company = queryText([
      '.job-details-jobs-unified-top-card__company-name a',
      '.job-details-jobs-unified-top-card__company-name',
      '.jobs-unified-top-card__company-name',
      '.job-details-jobs-unified-top-card__primary-description a'
    ]);
    description = queryText([
      '#job-details',
      '.jobs-description__content',
      '.jobs-description-content__text',
      '.jobs-box__html-content'
    ]);
  }
  // 3. Greenhouse
  else if (host.includes("greenhouse.io")) {
    role = queryText(['.app-title', 'h1.heading', 'h1']);
    company = queryText(['.company-name']);
    description = queryText(['#content', '#job-details', '.content']);
  }
  // 4. Lever
  else if (host.includes("lever.co")) {
    role = queryText(['.posting-headline h2', 'h2']);
    company = queryText(['.main-header-logo img[alt]', '.posting-headline .company-name']);
    description = queryText(['.section-wrapper', '.posting-page']);
  }
  // 5. Ashby
  else if (host.includes("ashbyhq.com")) {
    role = queryText(['h1', '[class*="heading"]']);
    company = queryText(['[class*="organization"]', '[class*="company"]']);
    description = queryText(['[class*="description"]', 'main']);
  }
  // 6. Y Combinator Work at a Startup
  else if (host.includes("workatastartup.com")) {
    role = queryText(['h1.company-name', 'h1']);
    company = queryText(['.company-title', 'h2']);
    description = queryText(['.job-description', '.content']);
  }

  // --- Fallback Heuristics ---

  // Fallback Role: First H1 or page title split
  if (!role) {
    const h1 = document.querySelector("h1");
    if (h1 && cleanText(h1.innerText).length < 80) {
      role = cleanText(h1.innerText);
    }
  }

  // Fallback Company & Role from Document Title: e.g. "Senior AI Engineer at Acme Inc | Wellfound"
  if (!company || !role) {
    const docTitle = document.title || "";
    const titleMatch = docTitle.match(/^([^|•\-–—]+)\s+(?:at|@|hiring for)\s+([^|•\-–—]+)/i) ||
                       docTitle.match(/^([^|•\-–—]+)\s*[-|–—]\s*([^|•\-–—]+)/);
    if (titleMatch) {
      if (!role) role = cleanText(titleMatch[1]);
      if (!company) company = cleanText(titleMatch[2]);
    }
  }

  // Fallback Company from OpenGraph or Schema meta tags
  if (!company) {
    const ogSite = document.querySelector('meta[property="og:site_name"]') ||
                    document.querySelector('meta[name="author"]');
    if (ogSite && ogSite.content) company = ogSite.content;
  }

  // Fallback Description
  if (userSelection.length > 50) {
    description = userSelection;
  } else if (!description || description.length < 100) {
    // Scan main, article, or largest text container
    const candidates = Array.from(document.querySelectorAll("article, main, [role='main'], div[class*='body'], div[class*='detail']"));
    let bestBlock = "";
    let maxLength = 0;

    for (const el of candidates) {
      const text = cleanText(el.innerText);
      if (text.length > maxLength && text.length < 15000) {
        maxLength = text.length;
        bestBlock = text;
      }
    }

    if (bestBlock.length > 100) {
      description = bestBlock;
    } else {
      description = cleanText(document.body.innerText).slice(0, 4000);
    }
  }

  return {
    company: cleanText(company) || "Hiring Team",
    role: cleanText(role) || "Target Role",
    description: cleanText(description).slice(0, 6000),
    url: window.location.href
  };
}

function queryText(selectors) {
  for (const selector of selectors) {
    try {
      const el = document.querySelector(selector);
      if (el) {
        if (el.tagName === "IMG" && el.alt) return cleanText(el.alt);
        const text = cleanText(el.innerText || el.textContent);
        if (text && text.length > 1) return text;
      }
    } catch (e) {}
  }
  return "";
}

function cleanText(str) {
  if (!str) return "";
  return str.replace(/\s+/g, " ").trim();
}

function pasteCoverLetter(text) {
  if (!text) return { success: false, message: "No text provided to paste." };

  const selectors = [
    'textarea[name*="cover" i]',
    'textarea[id*="cover" i]',
    'textarea[name*="letter" i]',
    'textarea[id*="letter" i]',
    'textarea[placeholder*="cover" i]',
    'textarea[placeholder*="letter" i]',
    'textarea[name*="notes" i]',
    'textarea[name*="comments" i]',
    'textarea[name*="additional" i]',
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
      if (el && isVisible(el)) {
        targetEl = el;
        break;
      }
    }
  }

  if (!targetEl) {
    return {
      success: false,
      message: "No active or visible cover letter field found on this page."
    };
  }

  if (targetEl.isContentEditable) {
    targetEl.innerText = text;
  } else {
    targetEl.value = text;
  }

  targetEl.dispatchEvent(new Event("input", { bubbles: true }));
  targetEl.dispatchEvent(new Event("change", { bubbles: true }));
  targetEl.focus();

  const prevBorder = targetEl.style.border;
  targetEl.style.border = "2px solid #10b981";
  setTimeout(() => { targetEl.style.border = prevBorder; }, 2000);

  return {
    success: true,
    message: "Successfully pasted cover letter into form field!"
  };
}

function isVisible(el) {
  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}
