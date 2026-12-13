/**
 * Vercel Serverless API Route — /api/interview
 *
 * Security:
 * - Reads API credentials exclusively from server-side environment variables:
 *   `INTERVIEWER_API_KEY` (or fallback `GEMINI_API_KEY` / `OPENAI_API_KEY`).
 * - Secrets are never exposed to the browser bundle on public Vercel deployments.
 * - Supports Google Gemini REST API and OpenAI-compatible Chat Completions API.
 * - Uses standard Web API Request/Response named exports on Node.js runtime.
 */

function detectServerProvider(apiKey, explicit) {
  if (explicit && explicit !== "auto") return explicit;
  if (apiKey.startsWith("AIza") || apiKey.startsWith("AQ.")) return "gemini";
  if (apiKey.startsWith("sk-") || apiKey.startsWith("gsk_") || apiKey.startsWith("xai-")) {
    return "openai";
  }
  return "gemini";
}

function getServerConfig() {
  const apiKey = (
    process.env.INTERVIEWER_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  ).trim();

  const provider = detectServerProvider(
    apiKey,
    (process.env.INTERVIEWER_PROVIDER || "auto").trim().toLowerCase()
  );
  const model =
    (process.env.INTERVIEWER_MODEL || "").trim() ||
    (provider === "openai" ? "gpt-4o-mini" : "gemini-3.5-flash-lite");
  const baseUrl =
    (process.env.INTERVIEWER_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");

  return {
    configured: apiKey.length >= 10 && apiKey !== "YOUR_API_KEY_HERE",
    apiKey,
    provider,
    model,
    baseUrl,
  };
}

function extractJsonObject(rawText) {
  const trimmed = String(rawText || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("Model response did not contain a valid JSON object.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

async function callGemini({ apiKey, model, systemPrompt, userPrompt }) {
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: 0.45,
      responseMimeType: "application/json",
    },
  });

  const encodedModel = encodeURIComponent(model);
  const endpoints = apiKey.startsWith("AQ.")
    ? [
        `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
        `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodedModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
      ]
    : [
        `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
      ];

  let lastErr = null;
  for (const endpoint of endpoints) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: payload,
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return extractJsonObject(text);
    }

    const errBody = await res.text();
    const error = new Error(`Gemini API HTTP ${res.status}: ${errBody.slice(0, 260)}`);
    error.status = res.status;
    lastErr = error;
    // Try alternate Google endpoint only on 400/401/403/404 for AQ. keys
    if (![400, 401, 403, 404].includes(res.status)) break;
  }

  throw lastErr || new Error("Gemini API request failed.");
}

async function callOpenAICompatible({ apiKey, model, baseUrl, systemPrompt, userPrompt }) {
  const endpoint = `${baseUrl}/chat/completions`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.45,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    const error = new Error(`OpenAI-compatible API HTTP ${res.status}: ${errBody.slice(0, 260)}`);
    error.status = res.status;
    throw error;
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "";
  return extractJsonObject(text);
}

export async function GET() {
  const cfg = getServerConfig();
  return Response.json(
    {
      ok: true,
      configured: cfg.configured,
      provider: cfg.configured ? cfg.provider : null,
      model: cfg.configured ? cfg.model : null,
      runtime: "vercel-nodejs",
    },
    { status: 200 }
  );
}

export async function POST(request) {
  try {
    const cfg = getServerConfig();
    if (!cfg.configured) {
      return Response.json(
        {
          error: "Server INTERVIEWER_API_KEY is not configured.",
          code: "NO_SERVER_KEY",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { action, systemPrompt, userPrompt, modelOverride } = body || {};

    if (!action || !systemPrompt || !userPrompt) {
      return Response.json(
        { error: "Missing required fields: action, systemPrompt, userPrompt." },
        { status: 400 }
      );
    }

    const model =
      typeof modelOverride === "string" && modelOverride.trim()
        ? modelOverride.trim()
        : cfg.model;

    const result =
      cfg.provider === "openai"
        ? await callOpenAICompatible({
            apiKey: cfg.apiKey,
            model,
            baseUrl: cfg.baseUrl,
            systemPrompt,
            userPrompt,
          })
        : await callGemini({
            apiKey: cfg.apiKey,
            model,
            systemPrompt,
            userPrompt,
          });

    return Response.json(
      {
        ok: true,
        provider: cfg.provider,
        model,
        data: result,
      },
      { status: 200 }
    );
  } catch (err) {
    const status = err?.status || 500;
    console.error("[/api/interview] Upstream LLM error:", {
      status,
      message: err?.message,
    });

    const code =
      status === 401 || status === 403
        ? "INVALID_KEY"
        : status === 429
        ? "QUOTA_EXCEEDED"
        : "UPSTREAM_ERROR";

    return Response.json(
      {
        error: err?.message || "Failed to process interview request.",
        code,
      },
      { status: status >= 400 && status < 600 ? status : 502 }
    );
  }
}
