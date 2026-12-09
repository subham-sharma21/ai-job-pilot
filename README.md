# JobCopilot AI
A Chrome Manifest V3 side panel that helps you turn a job description and your résumé into an editable cover letter. It never submits an application for you.

## Try it
1. Download the repository, open `chrome://extensions/`, enable **Developer mode**, and click **Load unpacked**. Select the folder containing `manifest.json`.
2. Open the side panel. Enter your real résumé and name in **Profile**, then save.
3. Open a job listing and use **Auto-Detect**, or paste the description. Click **Draft offline**. The letter uses matching lines quoted from your résumé. If there are no matches, it doesn't guess at qualifications.
4. Edit the draft, copy it, or paste it into an application yourself. You can save a job to the local tracker without a letter.

## Optional AI polish
In **Settings**, pick Groq or Google Gemini, enter your key, and click **Sync Models & Test** or **Save Settings**. Then click **Polish with AI (optional)**. This sends the draft and style options to the selected provider, not the complete résumé or job description. Job details, your résumé, and your tracker are stored locally by the extension. Review AI edits before using them. If the request is rejected, rate limited, times out, or returns no text, the draft remains available.

## Tests
Run `node --test sidepanel.test.cjs` with Node.js 20 or newer. Authenticated provider calls are mocked; for a live check, use **Sync Models & Test** with your own key.
