/**
 * Unified AI Client + Graceful Mock Fallback Engine
 *
 * Handles:
 * 1. Serverless Proxy routing (`/api/interview`) for safe public Vercel deployments.
 * 2. Local direct calls (Gemini / OpenAI-compatible) for localhost personal key testing.
 * 3. Seamless, non-blocking fallback to `MockEngine` whenever keys are missing,
 *    invalid, quota-limited (429), or unreachable.
 */
(function (global) {
  let lastEngineState = {
    mode: "mock", // "live" | "proxy" | "mock" | "fallback"
    label: "Mock Engine · Ready",
    detail: "Using built-in SysNet Interviewer bank & evaluator (add an API key in Settings for dynamic LLM mode).",
    provider: null,
    model: null,
  };

  let proxyProbeCache = null;

  function setEngineState(next) {
    lastEngineState = { ...lastEngineState, ...next };
    return lastEngineState;
  }

  function getEngineState() {
    return lastEngineState;
  }

  function extractJsonObject(rawText) {
    const trimmed = String(rawText || "").trim();
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : trimmed;
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start === -1 || end === -1) {
      throw new Error("Invalid JSON returned by LLM.");
    }
    return JSON.parse(candidate.slice(start, end + 1));
  }

  async function probeServerProxy() {
    if (global.location && global.location.protocol === "file:") {
      return { reachable: false, configured: false };
    }
    try {
      const res = await fetch("/api/interview", { method: "GET" });
      if (!res.ok) return { reachable: false, configured: false };
      const json = await res.json();
      proxyProbeCache = {
        reachable: true,
        configured: Boolean(json.configured),
        provider: json.provider || null,
        model: json.model || null,
      };
      return proxyProbeCache;
    } catch {
      proxyProbeCache = { reachable: false, configured: false };
      return proxyProbeCache;
    }
  }

  async function callDirectGemini({ apiKey, model, systemPrompt, userPrompt }) {
    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.45,
        responseMimeType: "application/json",
      },
    });

    const encodedModel = encodeURIComponent(model);
    const urls = apiKey.startsWith("AQ.")
      ? [
          `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
          `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodedModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
        ]
      : [
          `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
        ];

    let lastErr = null;
    for (const url of urls) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: payload,
      });

      if (res.ok) {
        const data = await res.json();
        const content = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        return extractJsonObject(content);
      }

      const txt = await res.text();
      const err = new Error(`Gemini HTTP ${res.status}: ${txt.slice(0, 180)}`);
      err.status = res.status;
      lastErr = err;
      if (![400, 401, 403, 404].includes(res.status)) break;
    }

    throw lastErr || new Error("Gemini request failed.");
  }

  async function callDirectOpenAI({ apiKey, model, baseUrl, systemPrompt, userPrompt }) {
    const cleanBase = (baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
    const res = await fetch(`${cleanBase}/chat/completions`, {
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
      const txt = await res.text();
      const err = new Error(`OpenAI-compatible HTTP ${res.status}: ${txt.slice(0, 180)}`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content || "";
    return extractJsonObject(content);
  }

  async function callServerProxy({ action, systemPrompt, userPrompt, modelOverride }) {
    const res = await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        systemPrompt,
        userPrompt,
        modelOverride: modelOverride || "",
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.error || `Server proxy HTTP ${res.status}`);
      err.status = res.status;
      err.code = json.code || "PROXY_ERROR";
      throw err;
    }
    return {
      data: json.data,
      provider: json.provider,
      model: json.model,
    };
  }

  function classifyErrorReason(err) {
    const status = err?.status;
    const code = err?.code;
    if (code === "NO_SERVER_KEY") {
      return "Server proxy has no INTERVIEWER_API_KEY configured yet";
    }
    if (status === 401 || status === 403 || code === "INVALID_KEY") {
      return "API key invalid or unauthorized (401/403)";
    }
    if (status === 429 || code === "QUOTA_EXCEEDED") {
      return "API quota or rate limit reached (429)";
    }
    return err?.message || "Live AI endpoint unreachable";
  }

  /**
   * Executes a live LLM JSON request if configured, or throws structured error
   * so caller gracefully falls back to MockEngine.
   */
  async function invokeLiveJson({ action, systemPrompt, userPrompt, settings }) {
    const cfg = global.SysNetApp.Config.resolveEffectiveConfig(settings);

    if (cfg.routingMode === "mock") {
      setEngineState({
        mode: "mock",
        label: "Mock Engine · Offline Mode",
        detail: "Offline Mock Engine explicitly selected in Settings.",
      });
      return { usedLive: false, reason: "offline-mode" };
    }

    const preferProxy =
      cfg.routingMode === "proxy" ||
      (cfg.routingMode === "auto" && (!cfg.isLocal || !cfg.hasLocalKey));

    // Attempt 1: Serverless Proxy (/api/interview)
    if (preferProxy && global.location?.protocol !== "file:") {
      // Avoid noisy 503 POSTs in Auto mode if initial GET probe already confirmed no server key
      if (
        cfg.routingMode === "auto" &&
        !cfg.hasLocalKey &&
        proxyProbeCache &&
        proxyProbeCache.reachable &&
        !proxyProbeCache.configured
      ) {
        setEngineState({
          mode: "mock",
          label: "Mock Engine · Ready",
          detail:
            "Built-in SysNet Interviewer & Tutor Engine active. Add an API key in Settings or set INTERVIEWER_API_KEY on Vercel for Live LLM mode.",
        });
        return { usedLive: false, reason: "no-key", fallbackNotice: false };
      }

      try {
        const res = await callServerProxy({
          action,
          systemPrompt,
          userPrompt,
          modelOverride: settings?.model,
        });
        setEngineState({
          mode: "proxy",
          label: `Live AI · Proxy (${res.provider || "server"})`,
          detail: `Connected securely via /api/interview (${res.model || "default model"}).`,
          provider: res.provider,
          model: res.model,
        });
        return { usedLive: true, data: res.data, source: `Live AI Proxy (${res.model})` };
      } catch (proxyErr) {
        // On auto mode, if proxy isn't configured but user attached a local test key, fall through to direct call
        if (!(cfg.routingMode === "auto" && cfg.hasLocalKey)) {
          const reason = classifyErrorReason(proxyErr);
          const isExplicitProxy = cfg.routingMode === "proxy";
          setEngineState({
            mode: isExplicitProxy ? "fallback" : "mock",
            label:
              proxyErr.code === "NO_SERVER_KEY"
                ? "Mock Engine · Ready"
                : "Mock Fallback · API Issue",
            detail: `${reason}. Practicing seamlessly with built-in Mock Engine.`,
          });
          return {
            usedLive: false,
            reason,
            fallbackNotice: isExplicitProxy || proxyErr.code !== "NO_SERVER_KEY",
          };
        }
      }
    }

    // Attempt 2: Direct local client call (Local testing with personal/runtime key)
    if (cfg.hasLocalKey) {
      try {
        const data =
          cfg.provider === "openai"
            ? await callDirectOpenAI({
                apiKey: cfg.apiKey,
                model: cfg.model,
                baseUrl: cfg.baseUrl,
                systemPrompt,
                userPrompt,
              })
            : await callDirectGemini({
                apiKey: cfg.apiKey,
                model: cfg.model,
                systemPrompt,
                userPrompt,
              });

        setEngineState({
          mode: "live",
          label: `Live AI · ${cfg.provider === "openai" ? "OpenAI" : "Gemini"}`,
          detail: `Direct local session active (${cfg.model}) via ${cfg.keySource}.`,
          provider: cfg.provider,
          model: cfg.model,
        });
        return { usedLive: true, data, source: `Live AI (${cfg.model})` };
      } catch (directErr) {
        const reason = classifyErrorReason(directErr);
        setEngineState({
          mode: "fallback",
          label: "Mock Fallback · Key/Quota",
          detail: `${reason}. Automatically switched to built-in Mock Engine so you can keep practicing.`,
        });
        return { usedLive: false, reason, fallbackNotice: true };
      }
    }

    // No server proxy key & no local key
    setEngineState({
      mode: "mock",
      label: "Mock Engine · No API Key",
      detail:
        "No live API key configured yet — practicing with the rich built-in SysNet Interviewer & Tutor Engine.",
    });
    return { usedLive: false, reason: "no-key", fallbackNotice: false };
  }

  function buildSystemPrompt(profile, personaLabel, interviewGoalId) {
    const profileText = global.SysNetApp.Profile.buildProfileContextText(profile);
    const goalObj = global.SysNetApp.Profile.getInterviewGoal(interviewGoalId);
    const groundingRules = global.SysNetApp.Profile.buildStrictGroundingRules();

    return [
      `You are "SysNet AI Interviewer", a realistic, constructive Technical & Behavioral Interviewer AND Mentor for a System & Network Engineer candidate.`,
      `Active Interviewer Persona: ${personaLabel}.`,
      `Active Interview Goal / Target Track: ${goalObj.label} — ${goalObj.promptGuidance}`,
      `Candidate Profile Grounding:\n${profileText}`,
      groundingRules,
      `Output Rules:`,
      `- Always stay grounded in real enterprise System & Network Engineering (M365/MDaemon-to-Exchange Online, Hybrid Entra ID/AD DS/GPO/Intune, Cisco/Aruba/Ruijie/FortiGate VLAN/VPN/SD-WAN/HA, Linux LPIC-2/Windows Server, Kaspersky Endpoint Security, STAR behavioral stories).`,
      `- Return STRICT valid JSON only (no markdown outside JSON).`,
      `- Provide clear, idiomatic interview English AND natural, accurate Vietnamese translations.`,
    ].join("\n\n");
  }

  async function generateQuestion({ topic, level, persona, interviewGoal, askedQuestions, profile, settings }) {
    const lvlInfo = global.SysNetApp.Profile.DIFFICULTY_LEVELS[level] || global.SysNetApp.Profile.DIFFICULTY_LEVELS[1];
    const focusObj =
      global.SysNetApp.Profile.FOCUS_AREAS.find((f) => f.id === topic) ||
      global.SysNetApp.Profile.FOCUS_AREAS[0];
    const personaObj =
      global.SysNetApp.Profile.INTERVIEWER_PERSONAS.find((p) => p.id === persona) ||
      global.SysNetApp.Profile.INTERVIEWER_PERSONAS[0];
    const goalObj = global.SysNetApp.Profile.getInterviewGoal(interviewGoal);

    const systemPrompt = buildSystemPrompt(profile, `${personaObj.label} — ${lvlInfo.round}`, interviewGoal);
    const recentList = (askedQuestions || []).slice(-8).join(" | ");

    const userPrompt = `Generate ONE fresh, realistic interview question tailored to this candidate and interview goal.
Focus Area: ${focusObj.label} (${focusObj.description})
Interview Goal: ${goalObj.label} (${goalObj.description})
Difficulty Level: L${level} — ${lvlInfo.name} (${lvlInfo.description})
Avoid repeating these recent questions: ${recentList || "None"}

Return STRICT JSON with this exact schema:
{
  "topic": "${topic === "all" ? "m365-ad|network-firewall|sysadmin|security-endpoint|behavioral" : topic}",
  "level": ${level},
  "round": "${lvlInfo.round}",
  "tags": ["Tag1", "Tag2", "Tag3"],
  "profileAnchors": ["Verified CV item 1 relevant to this question", "Verified CV item 2"],
  "questionEn": "Natural English interview question tailored to the candidate's real stack and active interview goal",
  "questionVi": "Clear, accurate Vietnamese translation of the question",
  "hints": ["Short keyword hint 1", "Short keyword hint 2", "Short keyword hint 3", "Short keyword hint 4"]
}`;

    const liveRes = await invokeLiveJson({
      action: "generate_question",
      systemPrompt,
      userPrompt,
      settings,
    });

    if (liveRes.usedLive && liveRes.data?.questionEn && liveRes.data?.questionVi) {
      const q = liveRes.data;
      return {
        question: {
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          topic: q.topic || (topic === "all" ? "m365-ad" : topic),
          level: Number(q.level) || level,
          round: q.round || lvlInfo.round,
          tags: Array.isArray(q.tags) ? q.tags.slice(0, 4) : [focusObj.shortLabel],
          profileAnchors: Array.isArray(q.profileAnchors) ? q.profileAnchors.slice(0, 4) : [],
          questionEn: q.questionEn,
          questionVi: q.questionVi,
          hints: Array.isArray(q.hints) ? q.hints.slice(0, 5) : [],
          source: liveRes.source,
          isLiveGenerated: true,
        },
        fallbackNotice: null,
      };
    }

    // Graceful fallback to curated SysNet question bank
    const mockQ = global.SysNetApp.MockEngine.pickNextQuestion({
      topic,
      level,
      excludeIds: settings?._excludeIds || [],
    });
    return {
      question: { ...mockQ, source: "Curated Bank (Offline)" },
      fallbackNotice: liveRes.fallbackNotice ? liveRes.reason : null,
    };
  }

  async function evaluateAnswer({ question, userAnswer, profile, settings, difficultyMode, interviewGoal }) {
    const lvlInfo =
      global.SysNetApp.Profile.DIFFICULTY_LEVELS[question.level] ||
      global.SysNetApp.Profile.DIFFICULTY_LEVELS[1];
    const goalObj = global.SysNetApp.Profile.getInterviewGoal(interviewGoal);
    const systemPrompt = buildSystemPrompt(profile, lvlInfo.round, interviewGoal);

    const userPrompt = `Evaluate the candidate's interview answer (they may type in English, Vietnamese, or mixed Viet-English) while cross-referencing their REAL verified profile and active Interview Goal.
Question (EN): ${question.questionEn}
Question (VI): ${question.questionVi}
Difficulty Level: L${question.level} (${lvlInfo.name})
Active Interview Goal: ${goalObj.label} (${goalObj.promptGuidance})
Candidate's Answer: """${userAnswer}"""

Evaluate fairly and constructively:
1. Technical accuracy & real-world enterprise depth.
2. Clarity & English/Vietnamese interview delivery.
3. Profile Cross-Reference: Identify which real CV experiences the candidate already used, and specifically explain how to weave in verified experience from Nguyễn Viết Thành's real profile (VNTT, Sunflower Media, Srithai, Linfox WMS Go-Live, 400+ MDaemon->Exchange Online, Hybrid Entra ID/Intune, AD DS/GPO, Cisco/Aruba/Ruijie/FortiGate, Kaspersky, Thủ Dầu Một Univ, 2026 CCNA/MS Pro/Linux/LPIC-2) WITHOUT inventing anything outside the profile.
4. Provide an upgraded Bilingual Sample Answer (EN + VI) aligned to BOTH the verified profile AND the active Interview Goal, plus 3-4 short Talking Points for quick recall.

Return STRICT JSON with this exact schema:
{
  "score": 7.8,
  "verdict": "Strong | Solid | Developing | Needs Fundamentals",
  "subscores": { "technical": 8, "completeness": 7, "clarity": 8 },
  "strengths": ["Concrete strength 1 (Vietnamese with EN terms)", "Concrete strength 2"],
  "gaps": ["Missing technical detail or gap 1 (Vietnamese with EN terms)", "Gap 2"],
  "englishCoaching": "Actionable tip in Vietnamese to sharpen their English phrasing for this answer",
  "profileAlignment": {
    "usedAnchors": ["Verified CV item the candidate mentioned, if any"],
    "suggestedAnchors": ["Verified CV item 1 to weave in", "Verified CV item 2"],
    "weavingAdviceVi": "Concrete Vietnamese coaching on how to weave real verified CV evidence into this answer without fabrication",
    "goalCoachingVi": "How to frame this answer specifically for the active Interview Goal (${goalObj.label}) while staying faithful to the real profile"
  },
  "talkingPoints": ["**Anchor 1:** Short bullet", "**Anchor 2:** Short bullet", "**Anchor 3:** Short bullet"],
  "progressionAdvice": "level_up | stay | step_down",
  "upgradedAnswerEn": "Polished, confident English interview answer strictly grounded in Nguyễn Viết Thành's verified profile and framed for ${goalObj.label}",
  "upgradedAnswerVi": "Accurate natural Vietnamese translation of the upgraded answer"
}`;

    const liveRes = await invokeLiveJson({
      action: "evaluate_answer",
      systemPrompt,
      userPrompt,
      settings,
    });

    if (liveRes.usedLive && typeof liveRes.data?.score === "number") {
      return {
        evaluation: {
          ...liveRes.data,
          goalLabel: goalObj.label,
          engineSource: liveRes.source,
        },
        fallbackNotice: null,
      };
    }

    const mockEval = global.SysNetApp.MockEngine.evaluateAnswerOffline({
      question,
      userAnswer,
      profile,
      difficultyMode,
      interviewGoal,
    });

    return {
      evaluation: {
        ...mockEval,
        engineSource: "Built-in Evaluator (Offline)",
      },
      fallbackNotice: liveRes.fallbackNotice ? liveRes.reason : null,
    };
  }

  async function explainConcept({ question, userNote, profile, settings, interviewGoal }) {
    const goalObj = global.SysNetApp.Profile.getInterviewGoal(interviewGoal);
    const systemPrompt = buildSystemPrompt(
      profile,
      "Supportive Senior SysNet Mentor / Tutor Mode (Profile-Grounded)",
      interviewGoal
    );
    const userPrompt = `The candidate triggered "Không biết / Gợi ý theo hồ sơ" (Explain & Profile-Grounded Answer Coach).
Question (EN): ${question.questionEn}
Question (VI): ${question.questionVi}
Difficulty Level: L${question.level}
Active Interview Goal: ${goalObj.label} (${goalObj.promptGuidance})
${userNote ? `Candidate note/attempt: """${userNote}"""` : ""}

Deliver 4 clear parts strictly grounded in Nguyễn Viết Thành's REAL verified profile (NEVER fabricate companies, titles, metrics, or projects outside the profile):
1. Clear Vietnamese explanation (core concept, why it matters in enterprise ops, step-by-step config/troubleshooting with accurate English terms and real CLI/console commands).
2. Profile-Grounded Bilingual Model Answer (EN + VI) using ONLY verified facts from the candidate's profile and framed for ${goalObj.label}.
3. 3–4 concise "Ý chính cần nhớ (Talking Points)" for fast memorization & reflex speaking.
4. An easier Confidence Check follow-up question (EN + VI + short VI answer).

Return STRICT JSON with this exact schema:
{
  "coreConceptVi": "Clear Vietnamese explanation of the core concept with accurate EN technical terms",
  "enterpriseWhyVi": "Why this matters in real enterprise IT environments like VNTT / multi-branch setups",
  "stepsVi": ["1. Step one...", "2. Step two...", "3. Step three...", "4. Step four..."],
  "commands": "# Real CLI / PowerShell / Admin Console commands block",
  "profileAnchors": ["Verified CV item 1 woven into the model answer", "Verified CV item 2"],
  "modelAnswerEn": "Strong natural English interview answer strictly grounded in Nguyễn Viết Thành's real CV (no fabrication)",
  "modelAnswerVi": "Clear Vietnamese translation of the model answer",
  "talkingPoints": [
    "**Short EN Hook 1:** Concise Vietnamese takeaway to memorize",
    "**Short EN Hook 2:** Concise Vietnamese takeaway",
    "**Short EN Hook 3:** Concise Vietnamese takeaway",
    "**CV Proof Hook:** How to tie back to verified profile"
  ],
  "confidenceCheck": {
    "questionEn": "Easier follow-up check question in English",
    "questionVi": "Vietnamese translation of the check question",
    "quickAnswerVi": "Short encouraging Vietnamese explanation of the right answer"
  }
}`;

    const liveRes = await invokeLiveJson({
      action: "explain_concept",
      systemPrompt,
      userPrompt,
      settings,
    });

    if (liveRes.usedLive && liveRes.data?.coreConceptVi && liveRes.data?.modelAnswerEn) {
      return {
        mentor: {
          ...liveRes.data,
          goalLabel: goalObj.label,
          engineSource: liveRes.source,
        },
        fallbackNotice: null,
      };
    }

    const mockMentor = global.SysNetApp.MockEngine.explainOffline(question, interviewGoal);
    return {
      mentor: {
        ...mockMentor,
        engineSource: "Built-in Mentor Engine (Offline)",
      },
      fallbackNotice: liveRes.fallbackNotice ? liveRes.reason : null,
    };
  }

  async function refreshInitialEngineStatus(settings) {
    const cfg = global.SysNetApp.Config.resolveEffectiveConfig(settings);
    if (cfg.routingMode === "mock") {
      return setEngineState({
        mode: "mock",
        label: "Mock Engine · Offline Mode",
        detail: "Offline Mock Engine selected in Settings.",
      });
    }

    const proxyInfo = await probeServerProxy();
    if (proxyInfo.configured && (cfg.routingMode === "proxy" || (cfg.routingMode === "auto" && (!cfg.isLocal || !cfg.hasLocalKey)))) {
      return setEngineState({
        mode: "proxy",
        label: `Live AI · Proxy (${proxyInfo.provider || "ready"})`,
        detail: `Serverless endpoint /api/interview is configured (${proxyInfo.model || "default"}).`,
        provider: proxyInfo.provider,
        model: proxyInfo.model,
      });
    }

    if (cfg.hasLocalKey && cfg.routingMode !== "proxy") {
      return setEngineState({
        mode: "live",
        label: `Live AI · ${cfg.provider === "openai" ? "OpenAI" : "Gemini"}`,
        detail: `Local key attached via ${cfg.keySource} (${cfg.model}).`,
        provider: cfg.provider,
        model: cfg.model,
      });
    }

    return setEngineState({
      mode: "mock",
      label: "Mock Engine · Ready",
      detail:
        "Built-in SysNet Interviewer & Tutor Engine active. Attach an API key in Settings or deploy with INTERVIEWER_API_KEY on Vercel for dynamic LLM mode.",
    });
  }

  async function testConnection(settings) {
    const cfg = global.SysNetApp.Config.resolveEffectiveConfig(settings);
    if (cfg.routingMode === "mock") {
      const totalQ = global.SysNetApp.QuestionBank?.ALL_QUESTIONS?.length || 20;
      return {
        ok: true,
        message: `Mock Engine Only mode is active — all ${totalQ} curated bilingual SysNet questions, heuristic evaluator, and Tutor Mode are ready offline.`,
      };
    }

    const testPrompt = 'Return strictly JSON: {"pong": true, "message": "SysNet AI connection OK"}';
    const res = await invokeLiveJson({
      action: "ping",
      systemPrompt: "Respond strictly with valid JSON only.",
      userPrompt: testPrompt,
      settings,
    });

    if (res.usedLive) {
      return {
        ok: true,
        message: `Connected successfully via ${res.source}! Live bilingual generation, coaching, and Tutor Mode are ready.`,
      };
    }

    return {
      ok: false,
      message: `Live connection unavailable (${res.reason}). Graceful fallback to Mock Engine is active so you can practice immediately.`,
    };
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.AIClient = {
    getEngineState,
    refreshInitialEngineStatus,
    generateQuestion,
    evaluateAnswer,
    explainConcept,
    testConnection,
  };
})(window);
