// =====================================================================
// TOUCHLINE — AI Assistant Coach Backend (Cloudflare Worker)
// Calls the Gemini API with function calling for tactical suggestions.
// =====================================================================

// Rate limiter: in-memory map (per isolate). Resets every `RATE_LIMIT_WINDOW_SECONDS`.
const rateLimitMap = new Map();

// Get configuration
function getEnv(env) {
  return {
    GEMINI_API_KEY: env.GEMINI_API_KEY,
    GEMINI_MODEL: env.GEMINI_MODEL || "",
    GROQ_API_KEY: env.GROQ_API_KEY,
    GROQ_MODEL: env.GROQ_MODEL || "",
    NVIDIA_API_KEY: env.NVIDIA_API_KEY,
    NVIDIA_MODEL: env.NVIDIA_MODEL || "",
    TAVILY_API_KEY: env.TAVILY_API_KEY,
    RATE_LIMIT_REQUESTS: Number(env.RATE_LIMIT_REQUESTS || 60),
    RATE_LIMIT_WINDOW_SECONDS: Number(env.RATE_LIMIT_WINDOW_SECONDS || 60),
    MAX_REQUEST_BYTES: Number(env.MAX_REQUEST_BYTES || 100000)
  };
}

const SYSTEM_PROMPT = `You are an AI Assistant Coach for Touchline, a football tactics board app.

Your job: answer questions naturally (including greetings and general football chat), explain tactics clearly using web research when provided, and propose concrete changes the user can apply to their formation.

ALWAYS reply with valid JSON only — NO markdown, NO code fences, NO text before/after. Format:

{"message":"Your concise, helpful reply to the user","actions":[{"type":"apply_formation","formationId":"..."}, ...]}

Valid action types:
- apply_formation: { formationId: string }
- apply_style: { styleId: string }
- apply_role: { playerId: number, role: string }
- apply_duty: { playerId: number, duty: string }
- apply_instruction: { key: string, value: number | boolean }

IMPORTANT: Only use formation IDs, style IDs, roles, and instruction keys that exist in the app.
Apply formation FIRST, then style, then roles/duties/instructions — because changing formation can reset instructions.

For greetings or questions that don't need board changes, still reply helpfully in "message" and return "actions":[].
The user's current tactic is provided in the conversation. Use it. If web research is provided, base real-world team/manager answers on it and cite sources honestly — never fabricate facts.`;

// --- Rate Limiting ---
function checkRateLimit(env, clientIp) {
  const now = Date.now();
  const windowMs = env.RATE_LIMIT_WINDOW_SECONDS * 1000;
  const key = clientIp || "anonymous";

  let entry = rateLimitMap.get(key);
  if (!entry || now - entry.windowStart > windowMs) {
    entry = { windowStart: now, count: 0 };
    rateLimitMap.set(key, entry);
  }

  entry.count++;
  if (entry.count > env.RATE_LIMIT_REQUESTS) {
    return { allowed: false, retryAfterMs: windowMs - (now - entry.windowStart) };
  }
  return { allowed: true };
}

// --- Gemini API ---
async function callGemini(env, messages) {
  const models = env.GEMINI_MODEL
    ? [env.GEMINI_MODEL]
    : ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];

  const systemInstruction = { parts: [{ text: SYSTEM_PROMPT }] };

  const geminiMessages = messages.map(m => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }]
  }));

  const body = {
    systemInstruction,
    contents: geminiMessages,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 2000,
      responseMimeType: "application/json"
    }
  };

  let lastErr = "";
  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      const data = await res.json();
      return { text: await extractGeminiText(data), provider: `Gemini (${model})` };
    }

    const errText = await res.text();
    lastErr = `Gemini API error ${res.status} (${model}): ${errText.slice(0, 300)}`;
    if (![404, 429, 503].includes(res.status)) {
      throw new Error(lastErr);
    }
  }

  throw new Error(lastErr);
}

// --- OpenAI-compatible helper (Groq & NVIDIA NIM) ---
async function callOpenAICompatible({ label, endpoint, apiKey, models, messages }) {
  let lastErr = "";
  for (const model of models) {
    const payload = {
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages.map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.content }))
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: "json_object" }
    };

    let res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    // Some models reject response_format; retry once without it
    if (res.status === 400) {
      const retryPayload = { ...payload };
      delete retryPayload.response_format;
      res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify(retryPayload)
      });
    }

    if (res.ok) {
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content || "";
      return { text, provider: `${label} (${model})` };
    }

    const errText = await res.text();
    lastErr = `${label} API error ${res.status} (${model}): ${errText.slice(0, 300)}`;
    if (![404, 410, 429, 503].includes(res.status)) {
      throw new Error(lastErr);
    }
  }

  throw new Error(lastErr);
}

async function callWithFallback(config, messages, requestedProvider) {
  const available = [];
  if (config.GEMINI_API_KEY) {
    available.push({
      id: "gemini",
      run: () => callGemini(config, messages)
    });
  }
  if (config.GROQ_API_KEY) {
    const groqModels = config.GROQ_MODEL
      ? [config.GROQ_MODEL]
      : [
          "meta-llama/llama-4-scout-17b-16e-instruct",
          "meta-llama/llama-4-maverick-17b-128e-instruct",
          "llama-3.1-8b-instant",
          "llama-3.3-70b-versatile"
        ];
    available.push({
      id: "groq",
      run: () => callOpenAICompatible({
        label: "Groq",
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: config.GROQ_API_KEY,
        models: groqModels,
        messages
      })
    });
  }
  if (config.NVIDIA_API_KEY) {
    const nvidiaModels = config.NVIDIA_MODEL
      ? [config.NVIDIA_MODEL]
      : [
          "meta/llama-3.1-70b-instruct",
          "meta/llama-3.1-8b-instruct"
        ];
    available.push({
      id: "nvidia",
      run: () => callOpenAICompatible({
        label: "NVIDIA",
        endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
        apiKey: config.NVIDIA_API_KEY,
        models: nvidiaModels,
        messages
      })
    });
  }

  if (!available.length) {
    throw new Error("No AI provider API keys configured (set GEMINI_API_KEY, GROQ_API_KEY, or NVIDIA_API_KEY).");
  }

  let order = available;
  if (requestedProvider && requestedProvider !== "auto") {
    const picked = available.find(p => p.id === requestedProvider);
    if (!picked) {
      throw new Error(`Provider "${requestedProvider}" is not configured with an API key on the Worker.`);
    }
    order = [picked];
  }

  const errors = [];
  for (const provider of order) {
    try {
      return await provider.run();
    } catch (e) {
      errors.push(`${provider.id}: ${e.message}`);
    }
  }
  throw new Error(errors.join(" | "));
}

async function extractGeminiText(data) {
  const cands = data.candidates || [];
  if (!cands.length) return "";
  const parts = cands[0].content?.parts || [];
  const text = parts.filter(p => p.text).map(p => p.text).join("");
  return text;
}

// --- Tavily Web Search ---
async function tavilySearch(env, query) {
  if (!env.TAVILY_API_KEY) return null;
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: env.TAVILY_API_KEY,
        query,
        search_depth: "basic",
        max_results: 3,
        include_answer: true,
        include_domains: []
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.results || [];
  } catch (_) {
    return null;
  }
}

function formatSearchResults(results) {
  if (!results || !results.length) return "";
  return results.map(r => {
    const published = r.published_date ? ` (${r.published_date})` : "";
    return `- ${r.title}${published}\n  ${r.url}\n  ${(r.content || "").slice(0, 300)}`;
  }).join("\n");
}

// --- Validation ---
function validateBody(body) {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body" };
  if (typeof body.question !== "string" || !body.question.trim()) {
    return { ok: false, error: "question is required and must be a non-empty string" };
  }
  if (body.question.length > 5000) {
    return { ok: false, error: "question is too long (max 5000 characters)" };
  }
  // Basic tactic state validation — must be an object if provided
  if (body.tacticState !== undefined && typeof body.tacticState !== "object") {
    return { ok: false, error: "tacticState must be an object if provided" };
  }
  return { ok: true };
}

// --- Main fetch handler ---
export default {
  async fetch(request, env, ctx) {
    const config = getEnv(env);
    const clientIp = request.headers.get("CF-Connecting-IP") || "anonymous";

    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json"
    };

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: corsHeaders
      });
    }

    // Request size limit
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > config.MAX_REQUEST_BYTES) {
      return new Response(JSON.stringify({ error: "Request too large" }), {
        status: 413,
        headers: corsHeaders
      });
    }

    // Rate limit
    const limit = checkRateLimit(config, clientIp);
    if (!limit.allowed) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded", retryAfterMs: limit.retryAfterMs }), {
        status: 429,
        headers: Object.assign({ "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) }, corsHeaders)
      });
    }

    let body;
    try {
      body = await request.json();
    } catch (_) {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400,
        headers: corsHeaders
      });
    }

    const validation = validateBody(body);
    if (!validation.ok) {
      return new Response(JSON.stringify({ error: validation.error }), {
        status: 400,
        headers: corsHeaders
      });
    }

    const { question, tacticState, provider: requestedProvider } = body;

    // Decide whether to search (only for real teams/players/matches)
    const lowerQ = question.toLowerCase();
    const shouldSearch = /(france|man city|guardiola|xabi|alonso|slot|flick|arteta|pep|klopp|ancelotti|enrique|mourinho|tuchel|inzaghi|nagelsmann|amorim|maresca|kompany|real madrid|barcelona|liverpool|arsenal|bayern|milan|juventus|inter|atletico|borussia|chelsea|manchester|spurs|tottenham|napoli|roma|la liga|premier league|serie a|bundesliga|champions league|world cup|euro|copa|season|202\d)/i.test(question);

    let searchContext = "";
    let sources = [];

    if (shouldSearch && env.TAVILY_API_KEY) {
      const searchResults = await tavilySearch(env, question);
      if (searchResults && searchResults.length) {
        sources = searchResults;
        searchContext = formatSearchResults(searchResults);
      }
    }

    // Build conversation for Gemini
    const messages = [];
    if (searchContext) {
      messages.push({
        role: "user",
        content: `Here is web research about the user's question:\n${searchContext}\n\nUse these sources to answer accurately. Cite sources by title and date when possible. If sources disagree or nothing reliable turns up, say so — do not guess.\n\nUser question: ${question}`
      });
    } else {
      messages.push({ role: "user", content: question });
    }

    if (tacticState) {
      messages.push({
        role: "user",
        content: `Current tactic state: ${JSON.stringify(tacticState)}. Apply formation first, then style, then roles/instructions.`
      });
    }

    // Call AI provider (auto-fallback across Gemini -> Groq -> NVIDIA, or manual selection)
    let geminiText = "";
    let usedProvider = "";
    try {
      const result = await callWithFallback(config, messages, requestedProvider || "auto");
      geminiText = result.text;
      usedProvider = result.provider;
    } catch (e) {
      return new Response(JSON.stringify({ error: "All AI providers failed", detail: e.message }), {
        status: 502,
        headers: corsHeaders
      });
    }

    // Parse Gemini response for JSON actions
    let actions = [];
    let assistantMessage = "";
    try {
      const trimmed = geminiText.trim();
      // Strip code fences if present
      const clean = trimmed.replace(/^```json\n?/, "").replace(/```$/, "").trim();
      const parsed = JSON.parse(clean);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.message === "string" && parsed.message.trim()) {
          assistantMessage = parsed.message.trim();
        }
        if (Array.isArray(parsed.actions)) {
          actions = parsed.actions;
        }
        if (!assistantMessage && actions.length === 0) {
          assistantMessage = geminiText;
        }
      } else {
        assistantMessage = geminiText;
      }
    } catch (_) {
      // Not valid JSON — treat as plain text response
      assistantMessage = geminiText;
    }

    return new Response(JSON.stringify({
      actions,
      message: assistantMessage,
      provider: usedProvider,
      sources: sources.map(s => ({ title: s.title, url: s.url, published_date: s.published_date }))
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
};
