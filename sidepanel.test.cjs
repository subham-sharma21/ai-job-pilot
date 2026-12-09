const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const source = fs.readFileSync(require("node:path").join(__dirname, "sidepanel.js"), "utf8");

function panel({data = {}, fetch = async () => { throw Error("unexpected API call"); }} = {}) {
  const elements = new Map();
  const element = (id) => {
    if (!elements.has(id)) elements.set(id, {
      value: "", innerText: "", textContent: "", style: {}, disabled: false,
      replaceChildren() { this.textContent = ""; }
    });
    return elements.get(id);
  };
  const context = vm.createContext({
    document: { querySelectorAll: () => [], getElementById: element, addEventListener() {} },
    window: {}, chrome: { storage: { local: { get: async () => data, set: async (x) => Object.assign(data, x) } } },
    fetch, AbortSignal, setTimeout: () => 0, console
  });
  vm.runInContext(source, context, {filename:"sidepanel.js"});
  return { element, run: (code) => vm.runInContext(code, context), data };
}

function setExample(element) {
  for (const [id, value] of Object.entries({
    companyName: "SearchApi", jobTitle: "AI Loop Engineer", jobDescription: "Build services with FastAPI and PostgreSQL. LangGraph is a plus.",
    candidateName: "Subham", masterResume: "- Built JobLens using FastAPI and PostgreSQL.\n- Designed layouts using Tailwind CSS."
  })) element(id).value = value;
}

test("offline draft quotes matching experience without a network or key", () => {
  const {element, run} = panel();
  setExample(element);
  assert.match(run("buildOfflineDraft()"), /Built JobLens using FastAPI and PostgreSQL/);
  assert.doesNotMatch(element("outputContainer").innerText, /LangGraph|Tailwind/);
  assert.match(element("resumeEvidence").textContent, /fastapi, postgresql/);
});

test("no overlap does not add résumé claims", () => {
  const {element, run} = panel();
  setExample(element);
  element("jobDescription").value = "Kafka and Elasticsearch needed.";
  assert.doesNotMatch(run("buildOfflineDraft()"), /JobLens|Kafka|Elasticsearch/);
  assert.match(element("generationStatus").innerText, /No relevant résumé lines/);
});

test("blocks the built-in sample résumé", () => {
  const {element, run} = panel();
  setExample(element);
  element("masterResume").value = run("DEFAULT_RESUME");
  assert.equal(run("buildOfflineDraft()"), "");
});

test("provider model selections stay separate and retired defaults migrate", () => {
  const {run} = panel();
  assert.equal(run('savedModel({selectedProvider:"gemini",selectedModel:"gemini-2.0-flash"},"gemini")'), "gemini-3.6-flash");
  assert.equal(run('savedModel({selectedProvider:"gemini",selectedModel:"gemini-3.6-flash"},"groq")'), "openai/gpt-oss-120b");
  assert.equal(run('savedModel({providerModels:{groq:"openai/gpt-oss-20b",gemini:"gemini-3.6-flash"}},"groq")'), "openai/gpt-oss-20b");
});

test("429 keeps the draft, shows retry timing, and makes only one request", async () => {
  let calls = 0;
  const {element, run} = panel({data:{groqApiKey:"mock-key"}, fetch:async () => {
    calls++;
    return new Response(JSON.stringify({error:{message:"rate limit"}}), {status:429, headers:{"retry-after":"15"}});
  }});
  setExample(element);
  const initial = run("buildOfflineDraft()");
  await run("handleGenerate()");
  assert.equal(calls, 1);
  assert.equal(element("outputContainer").innerText, initial);
  assert.match(element("generationStatus").innerText, /429.*15 seconds/);
  assert.equal(element("btnGenerate").disabled, false);
});

test("a timed out request leaves the offline draft editable", async () => {
  const {element, run} = panel({data:{groqApiKey:"mock-key"},fetch:async () => { throw new DOMException("timeout","TimeoutError"); }});
  setExample(element);
  await run("handleGenerate()");
  assert.match(element("outputContainer").innerText, /Built JobLens/);
  assert.match(element("generationStatus").innerText, /timed out/);
});

test("optional Gemini polish sends only the draft and preserves user edits", async () => {
  let respond, started;
  const requestStarted = new Promise(resolve => { started = resolve; });
  const {element, run} = panel({data:{selectedProvider:"gemini",geminiApiKey:"mock-key"}, fetch:async (url, init) => {
    assert.match(url,/generativelanguage\.googleapis\.com/);
    const body = JSON.parse(init.body);
    assert.equal(body.model,"gemini-3.6-flash");
    assert.equal(body.stream,false);
    assert.doesNotMatch(JSON.stringify(body),/LangGraph|Tailwind/);
    return new Promise(resolve => { respond = resolve; started(); });
  }});
  setExample(element);
  const pending = run("handleGenerate()");
  await requestStarted;
  element("outputContainer").innerText = "Edited by the user.";
  respond(new Response(JSON.stringify({choices:[{message:{content:"Polished draft"}}]})));
  await pending;
  assert.equal(element("outputContainer").innerText,"Edited by the user.");
});

test("a job can be saved without generating a cover letter", async () => {
  const {element, run, data} = panel();
  setExample(element);
  await run("handleSaveToTracker()");
  assert.equal(data.applications[0].company, "SearchApi");
  assert.equal(data.applications[0].letter, "");
});
