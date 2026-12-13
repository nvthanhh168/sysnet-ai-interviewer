/**
 * SysNet AI Interviewer — Nguyễn Viết Thành
 * Main Application Controller
 */
(function (global) {
  const { Profile, QuestionBank, Storage, Speech, MockEngine, AIClient, Config } = global.SysNetApp;

  const state = {
    view: "interview", // "interview" | "review" | "profile" | "settings"
    settings: null,
    profile: null,
    session: null,
    weakTopics: [],
    currentQuestion: null,
    hintVisible: false,
    viVisibleOverride: false,
    reviewFilter: "all",
    reviewTopic: "all",
    reviewSearch: "",
    busy: false,
    fallbackBannerDismissed: false,
  };

  const els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatInlineMarkdown(str) {
    return escapeHtml(str)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function showToast(message, type = "default") {
    const container = $("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "toast-success" : type === "warn" ? "toast-warn" : ""}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(6px)";
      toast.style.transition = "all 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $("icon-sun").classList.toggle("hidden", theme === "light");
    $("icon-moon").classList.toggle("hidden", theme === "dark");
    Storage.saveTheme(theme);
  }

  function switchView(viewName) {
    state.view = viewName;
    ["interview", "review", "profile", "settings"].forEach((v) => {
      const el = $(`view-${v}`);
      if (el) el.classList.toggle("hidden", v !== viewName);
    });
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === viewName);
    });
    closeMobileSidebar();

    if (viewName === "review") renderReviewView();
    if (viewName === "profile") renderProfileView();
    if (viewName === "settings") renderSettingsView();
  }

  function openMobileSidebar() {
    $("session-sidebar").classList.add("is-open");
    $("sidebar-backdrop").classList.remove("hidden");
  }

  function closeMobileSidebar() {
    $("session-sidebar").classList.remove("is-open");
    $("sidebar-backdrop").classList.add("hidden");
  }

  // ==================== ENGINE STATUS BADGE & BANNER ====================
  function renderEngineStatus(fallbackReason = null) {
    const info = AIClient.getEngineState();
    const badge = $("engine-status-badge");
    const text = $("engine-status-text");

    badge.className = "status-pill";
    if (info.mode === "live") badge.classList.add("status-live");
    else if (info.mode === "proxy") badge.classList.add("status-proxy");
    else if (info.mode === "fallback") badge.classList.add("status-fallback");
    else badge.classList.add("status-mock");

    text.textContent = info.label;
    badge.title = info.detail;

    const banner = $("fallback-banner");
    const bannerText = $("fallback-banner-text");
    if (fallbackReason) {
      state.fallbackBannerDismissed = false;
      bannerText.textContent = `Live AI unavailable (${fallbackReason}) — seamlessly switched to built-in Mock Interviewer & Tutor Engine so you can keep practicing uninterrupted.`;
      banner.classList.remove("hidden");
    } else if (info.mode === "live" || info.mode === "proxy") {
      banner.classList.add("hidden");
    }
  }

  // ==================== SIDEBAR & STATS ====================
  function renderFocusAreas() {
    const list = $("focus-area-list");
    list.innerHTML = Profile.FOCUS_AREAS.map((area) => {
      const active = state.session.focusArea === area.id ? "is-active" : "";
      return `
        <button class="focus-btn ${active}" type="button" data-focus="${area.id}" role="radio" aria-checked="${
          active ? "true" : "false"
        }">
          <span class="focus-btn-title">${escapeHtml(area.label)}</span>
          <span class="focus-btn-sub">${escapeHtml(area.labelVi)}</span>
        </button>
      `;
    }).join("");

    list.querySelectorAll(".focus-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextFocus = btn.dataset.focus;
        if (state.session.focusArea === nextFocus) return;
        state.session.focusArea = nextFocus;
        Storage.saveSession(state.session);
        renderFocusAreas();
        loadNextQuestion({ announce: true });
      });
    });
  }

  function renderPersonaOptions() {
    const select = $("select-persona");
    select.innerHTML = Profile.INTERVIEWER_PERSONAS.map(
      (p) => `<option value="${p.id}">${escapeHtml(p.label)}</option>`
    ).join("");
    select.value = state.session.persona || "auto";
  }

  function renderGoalOptions() {
    const select = $("select-interview-goal");
    select.innerHTML = Profile.INTERVIEW_GOALS.map(
      (g) => `<option value="${g.id}">${escapeHtml(g.label)}</option>`
    ).join("");
    const activeId = state.session.interviewGoal || "sysnet-english";
    select.value = activeId;
    const goalObj = Profile.getInterviewGoal(activeId);
    $("goal-hint").textContent = `${goalObj.labelVi}: ${goalObj.description}`;
  }

  function renderLevelLadder() {
    const mode = state.session.difficultyMode;
    const current = state.session.currentLevel || 1;
    $("select-difficulty-mode").value = mode;

    document.querySelectorAll("#level-ladder .ladder-step").forEach((el) => {
      const lvl = Number(el.dataset.level);
      el.classList.remove("is-current", "is-passed");
      if (lvl === current) el.classList.add("is-current");
      else if (mode === "progressive" && lvl < current) el.classList.add("is-passed");
    });

    const lvlMeta = Profile.DIFFICULTY_LEVELS[current];
    $("ladder-hint").textContent =
      mode === "progressive"
        ? `Auto Escalate active · Now at ${lvlMeta.code} (${lvlMeta.name}). Score ≥ 7.0–7.5 to level up!`
        : `Manual lock on ${lvlMeta.code} — ${lvlMeta.name}. Click any rung or switch to Auto Escalate.`;
  }

  function renderTelemetryStats() {
    const history = state.session.history || [];
    const evals = history.filter((h) => h.mode === "eval" && typeof h.score === "number");
    const explained = history.filter((h) => h.mode === "tutor");
    const avg = evals.length
      ? (evals.reduce((sum, h) => sum + h.score, 0) / evals.length).toFixed(1)
      : "—";

    $("stat-answered").textContent = String(evals.length);
    $("stat-explained").textContent = String(explained.length);
    $("stat-avg-score").textContent = avg === "—" ? "—" : `${avg}/10`;
    $("stat-weak").textContent = String(state.weakTopics.length);
    $("nav-weak-count").textContent = String(state.weakTopics.length);

    // Recent History list
    const histList = $("session-history-list");
    $("history-count-label").textContent = `${history.length} item${history.length === 1 ? "" : "s"}`;

    if (!history.length) {
      histList.innerHTML = `<div class="empty-mini">Answered &amp; explained questions appear here.</div>`;
      return;
    }

    histList.innerHTML = history
      .slice(0, 15)
      .map((item, idx) => {
        const tag =
          item.mode === "tutor"
            ? `<span style="color:var(--mentor)">🎓 Explained</span>`
            : `<span style="color:${
                item.score >= 7 ? "var(--success)" : "var(--warn)"
              }">★ ${item.score.toFixed(1)}/10</span>`;
        return `
          <button class="history-item" type="button" data-history-idx="${idx}">
            <div class="history-item-top">
              <span>L${item.question.level} · ${escapeHtml(getTopicShortLabel(item.question.topic))}</span>
              ${tag}
            </div>
            <div class="history-item-q">${escapeHtml(item.question.questionEn)}</div>
          </button>
        `;
      })
      .join("");

    histList.querySelectorAll(".history-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.session.history[Number(btn.dataset.historyIdx)];
        if (!item) return;
        loadSpecificQuestion(item.question, {
          replayHistoryItem: item,
        });
        closeMobileSidebar();
      });
    });
  }

  function getTopicShortLabel(topicId) {
    const found = Profile.FOCUS_AREAS.find((f) => f.id === topicId);
    return found ? found.shortLabel : topicId;
  }

  // ==================== QUESTION STAGE RENDERING ====================
  function renderCurrentQuestion() {
    const q = state.currentQuestion;
    if (!q) return;

    Speech.stopSpeaking();
    $("tts-q-label").textContent = "Listen (EN)";

    const lvlInfo = Profile.DIFFICULTY_LEVELS[q.level] || Profile.DIFFICULTY_LEVELS[1];
    const lvlBadge = $("q-level-badge");
    lvlBadge.className = `badge ${lvlInfo.badgeClass}`;
    lvlBadge.textContent = `${lvlInfo.code} · ${lvlInfo.name}`;

    $("q-topic-badge").textContent = getTopicShortLabel(q.topic);
    const goalObj = Profile.getInterviewGoal(state.session.interviewGoal);
    $("q-goal-badge").textContent = goalObj.shortLabel;
    $("q-goal-badge").title = `${goalObj.labelVi} — ${goalObj.description}`;
    $("q-round-badge").textContent = q.round || lvlInfo.round;
    $("q-source-badge").textContent = q.source || "Curated Bank";
    $("q-counter").textContent = `Q #${state.session.questionNumber}`;

    $("q-text-en").textContent = q.questionEn;
    $("q-text-vi").textContent = q.questionVi;

    const tagsRow = $("q-tags-row");
    tagsRow.innerHTML = (q.tags || [])
      .map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`)
      .join("");

    // Language display mode
    const langMode = state.session.langMode || "bilingual";
    const viTextEl = $("q-text-vi");
    const viToggleBtn = $("btn-toggle-vi");
    if (langMode === "en-primary" && !state.viVisibleOverride) {
      viTextEl.classList.add("hidden");
      viToggleBtn.classList.remove("hidden");
      viToggleBtn.textContent = "Show Vietnamese Translation";
    } else {
      viTextEl.classList.remove("hidden");
      if (langMode === "en-primary") {
        viToggleBtn.classList.remove("hidden");
        viToggleBtn.textContent = "Hide Translation";
      } else {
        viToggleBtn.classList.add("hidden");
      }
    }

    // Hints drawer
    const hintsBox = $("q-hints-box");
    const hintsList = $("q-hints-list");
    const shouldAutoShowHints = langMode === "vi-support" || state.hintVisible;
    hintsBox.classList.toggle("hidden", !shouldAutoShowHints);
    $("btn-toggle-hint").textContent = shouldAutoShowHints ? "💡 Hide Hints" : "💡 Hint / Key Points";
    hintsList.innerHTML = (q.hints || []).length
      ? q.hints.map((h) => `<li>${formatInlineMarkdown(h)}</li>`).join("")
      : "<li>Break your answer into: Core concept → Step-by-step action/CLI → Verification &amp; prevention.</li>";

    // Bookmark state
    updateBookmarkButton();

    // Auto-read TTS if enabled in preferences
    if (state.settings.autoTts && Speech.isTtsSupported()) {
      speakQuestionAudio();
    }
  }

  function updateBookmarkButton() {
    const btn = $("btn-bookmark-q");
    if (!state.currentQuestion) return;
    const saved = Storage.isWeakTopic(state.currentQuestion.id);
    btn.classList.toggle("is-bookmarked", saved);
    btn.title = saved
      ? "Saved in Weak Topics (click to remove)"
      : "Save to Weak Topics / Need Review";
  }

  function speakQuestionAudio() {
    if (!state.currentQuestion) return;
    if (!Speech.isTtsSupported()) {
      showToast("Web Speech TTS is not supported in this browser.", "warn");
      return;
    }
    const rate = Number($("select-tts-rate").value) || 1.0;
    Speech.speakEnglish(state.currentQuestion.questionEn, {
      rate,
      buttonId: "question-tts",
      onStart: () => {
        $("tts-q-label").textContent = "Stop Audio";
      },
      onEnd: () => {
        $("tts-q-label").textContent = "Listen (EN)";
      },
    });
  }

  function setBusy(isBusy, title = "Processing...", sub = "") {
    state.busy = isBusy;
    $("stage-loading").classList.toggle("hidden", !isBusy);
    $("loading-title").textContent = title;
    $("loading-sub").textContent = sub;
    $("btn-submit-answer").disabled = isBusy;
    $("btn-explain-this").disabled = isBusy;
    $("btn-quick-explain").disabled = isBusy;
    $("btn-next-question").disabled = isBusy;
    $("btn-sidebar-next").disabled = isBusy;
  }

  // ==================== QUESTION LOADING ====================
  async function loadNextQuestion({ announce = false } = {}) {
    if (state.busy) return;
    Speech.stopSpeaking();
    state.hintVisible = false;
    state.viVisibleOverride = false;
    $("feedback-container").innerHTML = "";
    $("answer-input").value = "";
    updateWordCount();

    const targetLevel =
      state.session.difficultyMode === "progressive"
        ? state.session.currentLevel || 1
        : Number(state.session.difficultyMode) || 1;
    state.session.currentLevel = targetLevel;

    setBusy(
      true,
      "Preparing next interview question...",
      `Tailoring L${targetLevel} ${getTopicShortLabel(state.session.focusArea)} question for Nguyễn Viết Thành`
    );

    try {
      const askedQuestions = (state.session.history || []).map((h) => h.question?.questionEn).filter(Boolean);
      const res = await AIClient.generateQuestion({
        topic: state.session.focusArea,
        level: targetLevel,
        persona: state.session.persona,
        interviewGoal: state.session.interviewGoal,
        askedQuestions,
        profile: state.profile,
        settings: {
          ...state.settings,
          _excludeIds: state.session.askedIds || [],
        },
      });

      state.currentQuestion = res.question;
      if (!state.session.askedIds.includes(res.question.id)) {
        state.session.askedIds.push(res.question.id);
      }
      if (announce) {
        state.session.questionNumber = (state.session.questionNumber || 1) + 1;
      }
      Storage.saveSession(state.session);
      renderLevelLadder();
      renderCurrentQuestion();
      renderEngineStatus(res.fallbackNotice);
    } finally {
      setBusy(false);
    }
  }

  function loadSpecificQuestion(question, { replayHistoryItem = null } = {}) {
    Speech.stopSpeaking();
    state.currentQuestion = question;
    state.hintVisible = false;
    state.viVisibleOverride = false;
    $("feedback-container").innerHTML = "";
    $("answer-input").value = replayHistoryItem?.userAnswer || "";
    updateWordCount();
    switchView("interview");
    renderCurrentQuestion();

    if (replayHistoryItem) {
      if (replayHistoryItem.mode === "tutor" && replayHistoryItem.mentor) {
        renderMentorCard(replayHistoryItem.mentor, question, { isReplay: true });
      } else if (replayHistoryItem.mode === "eval" && replayHistoryItem.evaluation) {
        renderEvaluationCard(replayHistoryItem.evaluation, question, null);
      }
    }
  }

  // ==================== SUBMIT ANSWER & TUTOR MODE ====================
  async function handleSubmitAnswer() {
    if (state.busy || !state.currentQuestion) return;
    const answerText = $("answer-input").value.trim();
    if (!answerText) {
      showToast("Nhập câu trả lời của bạn — hoặc bấm 'Không biết / Gợi ý theo hồ sơ' nhé!", "warn");
      $("answer-input").focus();
      return;
    }

    // Detect natural chat commands like "giải thích", "không biết", "explain", "hint"
    const cmd = MockEngine.detectChatCommand(answerText);
    if (cmd === "explain") {
      await handleExplainThis(answerText);
      return;
    }
    if (cmd === "hint") {
      state.hintVisible = true;
      renderCurrentQuestion();
      showToast("Đã mở Hint / Key Points gợi ý cho bạn!", "success");
      return;
    }

    setBusy(
      true,
      "Evaluating your interview answer...",
      "Checking SysNet accuracy, verified CV profile alignment & interview goal framing"
    );

    try {
      const { evaluation, fallbackNotice } = await AIClient.evaluateAnswer({
        question: state.currentQuestion,
        userAnswer: answerText,
        profile: state.profile,
        settings: state.settings,
        difficultyMode: state.session.difficultyMode,
        interviewGoal: state.session.interviewGoal,
      });

      // Handle adaptive progression (Easy -> Hard)
      let levelChangeText = null;
      if (state.session.difficultyMode === "progressive") {
        const cur = state.session.currentLevel || 1;
        if ((evaluation.progressionAdvice === "level_up" || evaluation.score >= 7.5) && cur < 4) {
          state.session.currentLevel = cur + 1;
          levelChangeText = `Level Up! Next question escalates L${cur} → L${cur + 1}`;
        } else if (evaluation.score < 4.5 && cur > 1) {
          state.session.currentLevel = cur - 1;
          levelChangeText = `Stepping to L${cur - 1} to reinforce fundamentals before re-escalating`;
        } else {
          levelChangeText = `Staying at L${cur} to solidify mastery`;
        }
      }

      // Save to session history
      state.session.history.unshift({
        id: `hist-${Date.now()}`,
        timestamp: new Date().toISOString(),
        question: state.currentQuestion,
        userAnswer: answerText,
        mode: "eval",
        score: evaluation.score,
        evaluation,
      });
      Storage.saveSession(state.session);

      // Auto-save low score (<7.0) to Weak Topics so candidate can drill it later
      if (evaluation.score < 7.0 && state.settings.autoSaveWeak) {
        state.weakTopics = Storage.upsertWeakTopic(
          state.currentQuestion,
          "low-score",
          evaluation.score
        );
        updateBookmarkButton();
      }

      renderEngineStatus(fallbackNotice);
      renderLevelLadder();
      renderTelemetryStats();
      renderEvaluationCard(evaluation, state.currentQuestion, levelChangeText);
    } finally {
      setBusy(false);
    }
  }

  async function handleExplainThis(userNote = "") {
    if (state.busy || !state.currentQuestion) return;

    setBusy(
      true,
      "Switching to Mentor Mode (Giải thích & Gợi ý theo hồ sơ)...",
      "Preparing clear explanation, CV-grounded EN/VI answer, 3–4 talking points & confidence check"
    );

    try {
      const { mentor, fallbackNotice } = await AIClient.explainConcept({
        question: state.currentQuestion,
        userNote,
        profile: state.profile,
        settings: state.settings,
        interviewGoal: state.session.interviewGoal,
      });

      // Save to session history
      state.session.history.unshift({
        id: `hist-${Date.now()}`,
        timestamp: new Date().toISOString(),
        question: state.currentQuestion,
        userAnswer: userNote || "[Requested Mentor / Tutor Explanation]",
        mode: "tutor",
        score: null,
        mentor,
      });
      Storage.saveSession(state.session);

      // Auto-save explained question into Weak Topics drawer
      if (state.settings.autoSaveWeak) {
        state.weakTopics = Storage.upsertWeakTopic(
          state.currentQuestion,
          "explained",
          null,
          mentor
        );
        updateBookmarkButton();
      }

      renderEngineStatus(fallbackNotice);
      renderTelemetryStats();
      renderMentorCard(mentor, state.currentQuestion);
    } finally {
      setBusy(false);
    }
  }

  // ==================== FEEDBACK CARD RENDERERS ====================
  function renderEvaluationCard(ev, question, levelChangeText) {
    const container = $("feedback-container");
    const scoreClass = ev.score >= 7.5 ? "score-high" : ev.score >= 5.5 ? "score-mid" : "score-low";
    const sub = ev.subscores || { technical: ev.score, completeness: ev.score, clarity: ev.score };
    const ttsId = `eval-model-tts-${Date.now()}`;
    const goalObj = Profile.getInterviewGoal(state.session.interviewGoal);
    const align = ev.profileAlignment || null;
    const talkingPoints = Array.isArray(ev.talkingPoints) ? ev.talkingPoints : [];

    const usedAnchorHtml =
      align && Array.isArray(align.usedAnchors) && align.usedAnchors.length
        ? align.usedAnchors
            .map((a) => `<span class="cv-anchor-pill is-used">✓ ${escapeHtml(a)}</span>`)
            .join("")
        : "";
    const suggestedAnchorHtml =
      align && Array.isArray(align.suggestedAnchors) && align.suggestedAnchors.length
        ? align.suggestedAnchors
            .map((a) => `<span class="cv-anchor-pill">📌 ${escapeHtml(a)}</span>`)
            .join("")
        : "";

    const card = document.createElement("article");
    card.className = "card eval-card";
    card.innerHTML = `
      <div class="eval-header">
        <div class="score-summary">
          <div class="score-ring ${scoreClass}">${Number(ev.score).toFixed(1)}</div>
          <div>
            <div class="score-verdict-title">${escapeHtml(ev.verdict || "Evaluated")} · ${Number(ev.score).toFixed(1)}/10</div>
            <div class="score-verdict-sub">
              ${levelChangeText ? escapeHtml(levelChangeText) : "Manual difficulty mode"} · ${escapeHtml(
                ev.goalLabel || goalObj.label
              )} · ${escapeHtml(ev.engineSource || "")}
            </div>
          </div>
        </div>

        <div class="subscore-grid">
          <div class="subscore-item">
            <div class="subscore-label-row"><span>Technical Accuracy</span><strong>${sub.technical}/10</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, sub.technical * 10)}%"></div></div>
          </div>
          <div class="subscore-item">
            <div class="subscore-label-row"><span>Enterprise Depth</span><strong>${sub.completeness}/10</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, sub.completeness * 10)}%"></div></div>
          </div>
          <div class="subscore-item">
            <div class="subscore-label-row"><span>Clarity &amp; Delivery</span><strong>${sub.clarity}/10</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, sub.clarity * 10)}%"></div></div>
          </div>
        </div>
      </div>

      <div class="eval-columns">
        <div class="eval-box">
          <h3 class="eval-box-title is-good">✓ Strengths · Điểm mạnh</h3>
          <ul class="bullet-list">
            ${(ev.strengths || []).map((s) => `<li>${formatInlineMarkdown(s)}</li>`).join("")}
          </ul>
        </div>
        <div class="eval-box">
          <h3 class="eval-box-title is-gap">△ Missing Points · Cần bổ sung</h3>
          <ul class="bullet-list">
            ${(ev.gaps || []).map((g) => `<li>${formatInlineMarkdown(g)}</li>`).join("")}
          </ul>
        </div>
      </div>

      ${
        align
          ? `
        <div class="profile-align-box">
          <div class="profile-align-header">
            <h3 class="profile-align-title">📌 Đối chiếu hồ sơ &amp; Mục tiêu phỏng vấn (Profile &amp; Goal Alignment)</h3>
            <span class="badge badge-goal">${escapeHtml(goalObj.shortLabel)}</span>
          </div>
          ${
            usedAnchorHtml || suggestedAnchorHtml
              ? `<div class="cv-anchor-chips">${usedAnchorHtml}${suggestedAnchorHtml}</div>`
              : ""
          }
          ${
            align.weavingAdviceVi
              ? `<p class="profile-align-prose"><strong>Lồng ghép kinh nghiệm thực tế từ CV:</strong> ${formatInlineMarkdown(
                  align.weavingAdviceVi
                )}</p>`
              : ""
          }
          ${
            align.goalCoachingVi
              ? `<p class="profile-align-prose"><strong>Góc nhìn theo mục tiêu:</strong> ${formatInlineMarkdown(
                  align.goalCoachingVi
                )}</p>`
              : ""
          }
        </div>
      `
          : ""
      }

      ${
        ev.englishCoaching
          ? `<div class="coaching-note"><strong>🎯 English / Bilingual Delivery Coaching:</strong> ${formatInlineMarkdown(
              ev.englishCoaching
            )}</div>`
          : ""
      }

      <div class="bilingual-answer-box">
        <div class="bilingual-answer-header">
          <span>✨ Câu trả lời mẫu cải thiện theo hồ sơ (Bilingual EN + VI)</span>
          <button class="btn btn-xs btn-ghost" type="button" data-tts-btn="${ttsId}">🔊 Listen Model Answer (EN)</button>
        </div>
        <div class="grounded-strip">
          <span>✓ Grounded strictly in Nguyễn Viết Thành's verified profile (không tự bịa thêm kinh nghiệm)</span>
          <span>Track: ${escapeHtml(ev.goalLabel || goalObj.label)}</span>
        </div>
        <div class="bilingual-answer-body">
          <p class="model-en">${formatInlineMarkdown(ev.upgradedAnswerEn || "")}</p>
          <p class="model-vi"><strong>Bản dịch tiếng Việt:</strong> ${formatInlineMarkdown(ev.upgradedAnswerVi || "")}</p>
        </div>
      </div>

      ${
        talkingPoints.length
          ? `
        <div class="talking-points-box">
          <h4 class="talking-points-title">⚡ Ý chính cần nhớ (Talking Points — Phản xạ nhanh)</h4>
          <ul class="talking-points-list">
            ${talkingPoints.slice(0, 4).map((tp) => `<li>${formatInlineMarkdown(tp)}</li>`).join("")}
          </ul>
        </div>
      `
          : ""
      }

      <div class="feedback-footer">
        <div class="btn-row">
          <button class="btn btn-mentor btn-sm" type="button" data-action="deep-explain">
            🎓 Không biết / Gợi ý theo hồ sơ (Giải thích sâu)
          </button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="save-weak">
            🔖 Save to Weak Topics
          </button>
        </div>
        <button class="btn btn-primary" type="button" data-action="next-q">
          Next Question →
        </button>
      </div>
    `;

    container.prepend(card);

    const ttsBtn = card.querySelector(`[data-tts-btn="${ttsId}"]`);
    ttsBtn.addEventListener("click", () => {
      const rate = Number($("select-tts-rate").value) || 1.0;
      Speech.speakEnglish(ev.upgradedAnswerEn, {
        rate,
        buttonId: ttsId,
        onStart: () => (ttsBtn.textContent = "⏹ Stop Audio"),
        onEnd: () => (ttsBtn.textContent = "🔊 Listen Model Answer (EN)"),
      });
    });

    card.querySelector('[data-action="deep-explain"]').addEventListener("click", () => {
      handleExplainThis("Giải thích sâu thêm & gợi ý câu trả lời theo hồ sơ của tôi.");
    });

    card.querySelector('[data-action="save-weak"]').addEventListener("click", () => {
      state.weakTopics = Storage.upsertWeakTopic(question, "bookmarked", ev.score);
      updateBookmarkButton();
      renderTelemetryStats();
      showToast("Saved question to Weak Topics for later review!", "success");
    });

    card.querySelector('[data-action="next-q"]').addEventListener("click", () => {
      loadNextQuestion({ announce: true });
    });

    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderMentorCard(mentor, question, { isReplay = false } = {}) {
    const container = $("feedback-container");
    const ttsId = `mentor-model-tts-${Date.now()}`;
    const check = mentor.confidenceCheck;
    const goalObj = Profile.getInterviewGoal(state.session.interviewGoal);
    const anchors = Array.isArray(mentor.profileAnchors) ? mentor.profileAnchors : [];
    const talkingPoints = Array.isArray(mentor.talkingPoints) ? mentor.talkingPoints : [];

    const card = document.createElement("article");
    card.className = "card mentor-card";
    card.innerHTML = `
      <div class="card-meta-row">
        <div class="meta-pills">
          <span class="badge badge-topic">🎓 Giải thích &amp; Gợi ý theo hồ sơ</span>
          <span class="badge badge-goal">${escapeHtml(goalObj.shortLabel)}</span>
          <span class="badge badge-subtle">${escapeHtml(mentor.engineSource || "Tutor Engine")}</span>
          ${
            !isReplay && state.settings.autoSaveWeak
              ? `<span class="badge badge-l3">Auto-saved to Weak Topics</span>`
              : ""
          }
        </div>
      </div>

      <div class="mentor-section">
        <h3 class="mentor-section-title">1. Giải thích dễ hiểu · Khái niệm cốt lõi &amp; Các bước xử lý</h3>
        <p class="mentor-prose">${formatInlineMarkdown(mentor.coreConceptVi || "")}</p>
        ${
          mentor.enterpriseWhyVi
            ? `<p class="mentor-prose mt-8"><strong>Lý do quan trọng trong môi trường thực tế (VNTT / Đa chi nhánh):</strong> ${formatInlineMarkdown(
                mentor.enterpriseWhyVi
              )}</p>`
            : ""
        }
        <ul class="mentor-steps mt-10">
          ${(mentor.stepsVi || []).map((step) => `<li>${formatInlineMarkdown(step)}</li>`).join("")}
        </ul>
        ${
          mentor.commands
            ? `
          <div class="code-block-wrap">
            <div class="code-block-header">
              <span>CLI / PowerShell / Admin Console Reference</span>
              <button class="btn btn-xs btn-ghost" type="button" data-action="copy-cmd">Copy CLI</button>
            </div>
            <pre class="code-block-pre"><code>${escapeHtml(mentor.commands)}</code></pre>
          </div>
        `
            : ""
        }
      </div>

      <div class="bilingual-answer-box">
        <div class="bilingual-answer-header">
          <span>2. Gợi ý câu trả lời dựa trên hồ sơ của tôi (EN + VI)</span>
          <button class="btn btn-xs btn-ghost" type="button" data-tts-btn="${ttsId}">🔊 Listen Model Answer (EN)</button>
        </div>
        <div class="grounded-strip">
          <span>✓ Grounded strictly in Nguyễn Viết Thành's verified CV (không bịa kinh nghiệm ngoài hồ sơ)</span>
          <span>Track: ${escapeHtml(mentor.goalLabel || goalObj.label)}</span>
        </div>
        <div class="bilingual-answer-body">
          ${
            anchors.length
              ? `<div class="cv-anchor-chips">${anchors
                  .map((a) => `<span class="cv-anchor-pill is-used">✓ ${escapeHtml(a)}</span>`)
                  .join("")}</div>`
              : ""
          }
          <p class="model-en">${formatInlineMarkdown(mentor.modelAnswerEn || "")}</p>
          <p class="model-vi"><strong>Bản dịch tiếng Việt (để nắm ý):</strong> ${formatInlineMarkdown(
            mentor.modelAnswerVi || ""
          )}</p>
        </div>
      </div>

      ${
        talkingPoints.length
          ? `
        <div class="talking-points-box">
          <h3 class="talking-points-title">3. Ý chính cần nhớ (Talking Points — 3–4 gạch đầu dòng dễ thuộc)</h3>
          <ul class="talking-points-list">
            ${talkingPoints.slice(0, 4).map((tp) => `<li>${formatInlineMarkdown(tp)}</li>`).join("")}
          </ul>
        </div>
      `
          : ""
      }

      ${
        check
          ? `
        <div class="confidence-box">
          <div class="confidence-title">4. Câu hỏi kiểm tra lại nhẹ hơn (Confidence Check — Củng cố trước khi sang câu mới)</div>
          <p class="confidence-q-en">${formatInlineMarkdown(check.questionEn || "")}</p>
          <p class="confidence-q-vi">${formatInlineMarkdown(check.questionVi || "")}</p>
          <div class="confidence-input-row">
            <input
              type="text"
              class="form-input form-input-sm"
              data-role="check-input"
              placeholder="Thử gõ nhanh ý trả lời của bạn (EN hoặc VI) để kiểm tra trí nhớ..."
            />
            <button class="btn btn-primary btn-xs" type="button" data-action="verify-check-ans">
              Kiểm tra nhanh
            </button>
            <button class="btn btn-secondary btn-xs" type="button" data-action="toggle-check-ans">
              Xem đáp án
            </button>
          </div>
          <div class="confidence-answer-reveal hidden" data-role="check-answer">
            <div data-role="check-user-echo"></div>
            <div><strong>✓ Đáp án chuẩn:</strong> ${formatInlineMarkdown(check.quickAnswerVi || "")}</div>
          </div>
        </div>
      `
          : ""
      }

      <div class="feedback-footer">
        <button class="btn btn-secondary btn-sm" type="button" data-action="retry-own-words">
          ✍️ Thử tự diễn đạt lại câu này bằng lời của bạn
        </button>
        <button class="btn btn-primary" type="button" data-action="next-q">
          Hiểu rồi · Next Question →
        </button>
      </div>
    `;

    container.prepend(card);

    const ttsBtn = card.querySelector(`[data-tts-btn="${ttsId}"]`);
    ttsBtn.addEventListener("click", () => {
      const rate = Number($("select-tts-rate").value) || 1.0;
      Speech.speakEnglish(mentor.modelAnswerEn, {
        rate,
        buttonId: ttsId,
        onStart: () => (ttsBtn.textContent = "⏹ Stop Audio"),
        onEnd: () => (ttsBtn.textContent = "🔊 Listen Model Answer (EN)"),
      });
    });

    const copyBtn = card.querySelector('[data-action="copy-cmd"]');
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(mentor.commands || "");
        showToast("Copied CLI commands!", "success");
      });
    }

    const checkBtn = card.querySelector('[data-action="toggle-check-ans"]');
    const verifyCheckBtn = card.querySelector('[data-action="verify-check-ans"]');
    const checkInput = card.querySelector('[data-role="check-input"]');
    const checkBox = card.querySelector('[data-role="check-answer"]');
    const checkEcho = card.querySelector('[data-role="check-user-echo"]');

    if (checkBtn && checkBox) {
      checkBtn.addEventListener("click", () => {
        const hidden = checkBox.classList.toggle("hidden");
        checkBtn.textContent = hidden ? "Xem đáp án" : "Ẩn đáp án";
      });
    }

    if (verifyCheckBtn && checkInput && checkBox) {
      const runQuickCheck = () => {
        const attempt = checkInput.value.trim();
        checkBox.classList.remove("hidden");
        if (checkBtn) checkBtn.textContent = "Ẩn đáp án";
        if (checkEcho) {
          checkEcho.innerHTML = attempt
            ? `<div style="margin-bottom:6px;color:var(--accent)"><strong>↳ Ý bạn vừa trả lời:</strong> ${escapeHtml(
                attempt
              )} — Tốt lắm! Hãy đối chiếu với đáp án chuẩn ngay bên dưới để chốt nhớ chắc nhé.</div>`
            : "";
        }
      };
      verifyCheckBtn.addEventListener("click", runQuickCheck);
      checkInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          runQuickCheck();
        }
      });
    }

    card.querySelector('[data-action="retry-own-words"]').addEventListener("click", () => {
      $("answer-input").value = "";
      $("answer-input").placeholder =
        "Hãy thử tự diễn đạt lại bằng tiếng Anh dựa trên 3–4 Talking Points vừa học (không cần thuộc lòng nguyên văn)...";
      $("answer-input").focus();
      updateWordCount();
    });

    card.querySelector('[data-action="next-q"]').addEventListener("click", () => {
      loadNextQuestion({ announce: true });
    });

    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ==================== REVIEW & WEAK TOPICS VIEW ====================
  function renderReviewView() {
    state.weakTopics = Storage.loadWeakTopics();

    // Populate topic filter select once
    const topicSelect = $("review-topic-filter");
    if (topicSelect.options.length <= 1) {
      Profile.FOCUS_AREAS.filter((f) => f.id !== "all").forEach((f) => {
        const opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.label;
        topicSelect.appendChild(opt);
      });
    }

    // Breakdown pills by topic
    const counts = {};
    state.weakTopics.forEach((item) => {
      const t = item.question?.topic || "other";
      counts[t] = (counts[t] || 0) + 1;
    });

    const breakdownEl = $("weak-topic-breakdown");
    breakdownEl.innerHTML = Profile.FOCUS_AREAS.filter((f) => f.id !== "all")
      .map((f) => {
        const n = counts[f.id] || 0;
        return `
          <div class="breakdown-pill">
            <span>${escapeHtml(f.shortLabel)}</span>
            <span class="breakdown-count">${n}</span>
          </div>
        `;
      })
      .join("");

    // Filter items
    const qStr = state.reviewSearch.toLowerCase().trim();
    const filtered = state.weakTopics.filter((item) => {
      if (state.reviewFilter !== "all" && !(item.reasons || []).includes(state.reviewFilter)) {
        return false;
      }
      if (state.reviewTopic !== "all" && item.question?.topic !== state.reviewTopic) {
        return false;
      }
      if (qStr) {
        const hay = `${item.question?.questionEn || ""} ${item.question?.questionVi || ""} ${(
          item.question?.tags || []
        ).join(" ")}`.toLowerCase();
        if (!hay.includes(qStr)) return false;
      }
      return true;
    });

    const listEl = $("weak-items-list");
    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>${state.weakTopics.length ? "No matching weak topics" : "Chưa có câu hỏi nào trong danh sách ôn tập"}</h3>
          <p>${
            state.weakTopics.length
              ? "Try clearing your search or switching the filter chip."
              : "Bấm nút 'Không biết / Giải thích cho tôi' hoặc biểu tượng Bookmark 🔖 ở màn Interview để lưu lại những chủ đề cần ôn kỹ."
          }</p>
          <button class="btn btn-primary" type="button" id="btn-empty-back-interview">Back to Interview Stage</button>
        </div>
      `;
      $("btn-empty-back-interview")?.addEventListener("click", () => switchView("interview"));
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const q = item.question;
        const lvl = Profile.DIFFICULTY_LEVELS[q.level] || Profile.DIFFICULTY_LEVELS[1];
        const reasonPills = (item.reasons || [])
          .map((r) => {
            if (r === "explained") return `<span class="badge badge-topic">🎓 Explained</span>`;
            if (r === "low-score")
              return `<span class="badge badge-l3">Score ${item.lastScore?.toFixed(1) ?? "<7"}/10</span>`;
            return `<span class="badge badge-subtle">🔖 Bookmarked</span>`;
          })
          .join("");

        return `
          <article class="card weak-card" data-weak-id="${escapeHtml(item.id)}">
            <div class="meta-pills">
              <span class="badge ${lvl.badgeClass}">${lvl.code}</span>
              <span class="badge badge-subtle">${escapeHtml(getTopicShortLabel(q.topic))}</span>
              ${reasonPills}
            </div>
            <p class="weak-card-en">${escapeHtml(q.questionEn)}</p>
            <p class="weak-card-vi">${escapeHtml(q.questionVi)}</p>
            <div class="weak-card-actions">
              <button class="btn btn-primary btn-sm" type="button" data-act="drill">Practice Again →</button>
              <button class="btn btn-ghost btn-sm" type="button" data-act="mastered">✓ Mark Mastered</button>
            </div>
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll(".weak-card").forEach((card) => {
      const id = card.dataset.weakId;
      const item = state.weakTopics.find((w) => w.id === id);
      if (!item) return;

      card.querySelector('[data-act="drill"]').addEventListener("click", () => {
        loadSpecificQuestion(item.question);
      });

      card.querySelector('[data-act="mastered"]').addEventListener("click", () => {
        state.weakTopics = Storage.removeWeakTopic(id);
        renderTelemetryStats();
        renderReviewView();
        updateBookmarkButton();
        showToast("Marked as mastered and removed from Weak Topics!", "success");
      });
    });
  }

  // ==================== CANDIDATE PROFILE VIEW ====================
  function renderProfileView() {
    const p = state.profile;
    $("hero-name").textContent = p.fullName;
    $("hero-headline").textContent = p.currentRole;
    $("profile-portfolio-link").href = p.portfolioUrl || "https://my-portfolio-nvthanh.vercel.app/";
    $("hero-certs").innerHTML = (p.certifications || [])
      .map((c) => `<span class="tag-chip">${escapeHtml(c)}</span>`)
      .join("");

    $("prof-name").value = p.fullName || "";
    $("prof-portfolio").value = p.portfolioUrl || "";
    $("prof-current-role").value = p.currentRole || "";
    $("prof-prev-exp").value = (p.previousExperience || []).join("\n");
    $("prof-education").value = p.education || "";
    $("prof-certs").value = (p.certifications || []).join("\n");
    $("prof-english-goal").value = p.englishGoal || "";
    $("prof-custom-notes").value = p.customNotes || "";

    const projWrap = $("prof-projects-editor");
    projWrap.innerHTML = (p.keyProjects || [])
      .map(
        (proj, idx) => `
        <div class="project-edit-box">
          <label class="field-label">Project #${idx + 1} Title</label>
          <input class="form-input" type="text" data-proj-title="${idx}" value="${escapeHtml(proj.title)}" />
          <label class="field-label mt-8">Impact &amp; Tech Stack Summary</label>
          <textarea class="form-textarea" rows="3" data-proj-summary="${idx}">${escapeHtml(proj.summary)}</textarea>
        </div>
      `
      )
      .join("");
  }

  function saveProfileFromForm() {
    const projects = [];
    document.querySelectorAll("[data-proj-title]").forEach((titleInput) => {
      const idx = titleInput.dataset.projTitle;
      const summaryInput = document.querySelector(`[data-proj-summary="${idx}"]`);
      projects.push({
        title: titleInput.value.trim() || `Project #${Number(idx) + 1}`,
        summary: summaryInput ? summaryInput.value.trim() : "",
      });
    });

    state.profile = {
      ...state.profile,
      fullName: $("prof-name").value.trim() || "Nguyễn Viết Thành",
      portfolioUrl: $("prof-portfolio").value.trim() || "https://my-portfolio-nvthanh.vercel.app/",
      currentRole: $("prof-current-role").value.trim(),
      previousExperience: $("prof-prev-exp")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      education: $("prof-education").value.trim(),
      certifications: $("prof-certs")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      englishGoal: $("prof-english-goal").value.trim(),
      customNotes: $("prof-custom-notes").value.trim(),
      keyProjects: projects,
    };

    Storage.saveProfile(state.profile);
    renderProfileView();
    showToast("Candidate profile saved & synced to Interviewer persona!", "success");
  }

  // ==================== SETTINGS & API CONFIG VIEW ====================
  function renderSettingsView() {
    const s = state.settings;
    const eff = Config.resolveEffectiveConfig(s);

    $("set-routing-mode").value = s.routingMode || "auto";
    $("set-provider").value = s.provider || "auto";
    $("set-model").value = s.model || "";
    $("set-api-key").value = s.apiKeyOverride || "";
    $("set-base-url").value = s.baseUrl || "";
    $("set-auto-save-weak").checked = Boolean(s.autoSaveWeak);
    $("set-auto-tts").checked = Boolean(s.autoTts);

    $("settings-runtime-badge").textContent = eff.isLocal ? "Local Environment" : "Public Deployment";
    $("runtime-key-status").textContent = eff.hasLocalKey
      ? `Active local key source: ${eff.keySource} (detected provider: ${eff.provider}, model: ${eff.model}).`
      : `No local browser/env key attached (CONFIGURED_API_KEY is placeholder). Using ${
          eff.isLocal ? "Mock Engine or /api/interview if running proxy" : "Serverless Proxy /api/interview with Mock fallback"
        }.`;
  }

  async function saveSettingsFromForm() {
    state.settings = {
      ...state.settings,
      routingMode: $("set-routing-mode").value,
      provider: $("set-provider").value,
      model: $("set-model").value.trim(),
      apiKeyOverride: $("set-api-key").value.trim(),
      baseUrl: $("set-base-url").value.trim(),
      autoSaveWeak: $("set-auto-save-weak").checked,
      autoTts: $("set-auto-tts").checked,
    };
    Storage.saveSettings(state.settings);
    await AIClient.refreshInitialEngineStatus(state.settings);
    renderEngineStatus();
    renderSettingsView();
    showToast("API & practice settings saved!", "success");
  }

  async function handleTestConnection() {
    await saveSettingsFromForm();
    const box = $("test-connection-result");
    box.className = "diagnostic-box";
    box.textContent = "Testing connection...";
    box.classList.remove("hidden");

    const res = await AIClient.testConnection(state.settings);
    box.className = `diagnostic-box ${res.ok ? "is-ok" : "is-warn"}`;
    box.textContent = res.message;
    renderEngineStatus();
  }

  function updateWordCount() {
    const val = $("answer-input").value.trim();
    const count = val ? val.split(/\s+/).length : 0;
    $("answer-word-count").textContent = `${count} word${count === 1 ? "" : "s"}`;
  }

  // ==================== EVENT WIRING ====================
  function bindEvents() {
    // Topbar navigation
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    $("engine-status-badge").addEventListener("click", () => switchView("settings"));
    $("btn-banner-settings").addEventListener("click", () => switchView("settings"));
    $("btn-banner-dismiss").addEventListener("click", () => {
      state.fallbackBannerDismissed = true;
      $("fallback-banner").classList.add("hidden");
    });

    $("btn-theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    // Mobile sidebar
    $("btn-mobile-sidebar").addEventListener("click", openMobileSidebar);
    $("btn-close-sidebar").addEventListener("click", closeMobileSidebar);
    $("sidebar-backdrop").addEventListener("click", closeMobileSidebar);

    // Difficulty mode & clickable ladder
    $("select-difficulty-mode").addEventListener("change", (e) => {
      const val = e.target.value;
      state.session.difficultyMode = val;
      state.session.currentLevel = val === "progressive" ? 1 : Number(val);
      Storage.saveSession(state.session);
      renderLevelLadder();
      loadNextQuestion({ announce: true });
    });

    document.querySelectorAll("#level-ladder .ladder-step").forEach((step) => {
      step.addEventListener("click", () => {
        const lvl = Number(step.dataset.level);
        state.session.currentLevel = lvl;
        if (state.session.difficultyMode !== "progressive") {
          state.session.difficultyMode = String(lvl);
        }
        Storage.saveSession(state.session);
        renderLevelLadder();
        loadNextQuestion({ announce: true });
      });
    });

    $("select-interview-goal").addEventListener("change", (e) => {
      state.session.interviewGoal = e.target.value;
      Storage.saveSession(state.session);
      renderGoalOptions();
      renderCurrentQuestion();
      const goalObj = Profile.getInterviewGoal(state.session.interviewGoal);
      showToast(`Switched interview goal → ${goalObj.label} (verified CV preserved)`, "success");
    });

    $("select-persona").addEventListener("change", (e) => {
      state.session.persona = e.target.value;
      Storage.saveSession(state.session);
      showToast("Updated interviewer persona for upcoming questions.", "success");
    });

    $("select-lang-mode").addEventListener("change", (e) => {
      state.session.langMode = e.target.value;
      state.viVisibleOverride = false;
      Storage.saveSession(state.session);
      renderCurrentQuestion();
    });

    $("btn-sidebar-next").addEventListener("click", () => {
      closeMobileSidebar();
      loadNextQuestion({ announce: true });
    });

    $("btn-reset-session").addEventListener("click", () => {
      state.session = Storage.resetSession(true);
      renderLevelLadder();
      renderTelemetryStats();
      loadNextQuestion({ announce: false });
      showToast("Started a fresh interview session!", "success");
    });

    // Question card controls
    $("btn-tts-question").addEventListener("click", speakQuestionAudio);
    $("select-tts-rate").addEventListener("change", (e) => {
      state.settings.ttsRate = Number(e.target.value) || 1.0;
      Storage.saveSettings(state.settings);
    });

    $("btn-copy-question").addEventListener("click", () => {
      if (!state.currentQuestion) return;
      navigator.clipboard?.writeText(state.currentQuestion.questionEn);
      showToast("Copied English question!", "success");
    });

    $("btn-toggle-vi").addEventListener("click", () => {
      state.viVisibleOverride = !state.viVisibleOverride;
      renderCurrentQuestion();
    });

    $("btn-toggle-hint").addEventListener("click", () => {
      state.hintVisible = !state.hintVisible;
      renderCurrentQuestion();
    });

    $("btn-bookmark-q").addEventListener("click", () => {
      if (!state.currentQuestion) return;
      if (Storage.isWeakTopic(state.currentQuestion.id)) {
        state.weakTopics = Storage.removeWeakTopic(state.currentQuestion.id);
        showToast("Removed from Weak Topics.");
      } else {
        state.weakTopics = Storage.upsertWeakTopic(state.currentQuestion, "bookmarked");
        showToast("Saved to Weak Topics / Need Review!", "success");
      }
      updateBookmarkButton();
      renderTelemetryStats();
    });

    $("btn-explain-this").addEventListener("click", () => handleExplainThis(""));
    $("btn-quick-explain").addEventListener("click", () => handleExplainThis($("answer-input").value.trim()));
    $("btn-next-question").addEventListener("click", () => loadNextQuestion({ announce: true }));

    // Composer controls & Ctrl+Enter / Cmd+Enter shortcut
    $("answer-input").addEventListener("input", updateWordCount);
    $("answer-input").addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmitAnswer();
      }
    });
    $("btn-submit-answer").addEventListener("click", handleSubmitAnswer);

    // Optional Speech-to-Text button (if supported by browser)
    if (Speech.isSttSupported()) {
      const micBtn = $("btn-stt-mic");
      micBtn.classList.remove("hidden");
      micBtn.addEventListener("click", () => {
        Speech.toggleDictation({
          onStateChange: (active) => {
            micBtn.textContent = active ? "🔴 Listening..." : "🎤 Speak (EN)";
          },
          onResult: (transcript) => {
            const box = $("answer-input");
            box.value = box.value ? `${box.value.trim()} ${transcript}` : transcript;
            updateWordCount();
          },
          onError: (msg) => showToast(`Voice input: ${msg}`, "warn"),
        });
      });
    }

    // Review / Weak Topics view controls
    $("review-filter-tabs").querySelectorAll(".chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.reviewFilter = btn.dataset.filter;
        $("review-filter-tabs").querySelectorAll(".chip-btn").forEach((b) =>
          b.classList.toggle("is-active", b === btn)
        );
        renderReviewView();
      });
    });

    $("review-topic-filter").addEventListener("change", (e) => {
      state.reviewTopic = e.target.value;
      renderReviewView();
    });

    $("review-search-input").addEventListener("input", (e) => {
      state.reviewSearch = e.target.value;
      renderReviewView();
    });

    $("btn-drill-random-weak").addEventListener("click", () => {
      if (!state.weakTopics.length) {
        showToast("No weak topics saved yet — practice on the Interview Stage first!", "warn");
        return;
      }
      const nextWeak = state.weakTopics[0];
      loadSpecificQuestion(nextWeak.question);
    });

    // Profile view controls
    $("btn-save-profile").addEventListener("click", saveProfileFromForm);
    $("btn-reset-profile").addEventListener("click", () => {
      state.profile = Storage.resetProfile();
      renderProfileView();
      showToast("Restored Nguyễn Viết Thành's default profile.", "success");
    });

    // Settings view controls
    $("btn-toggle-key-vis").addEventListener("click", () => {
      const input = $("set-api-key");
      const isPwd = input.type === "password";
      input.type = isPwd ? "text" : "password";
      $("btn-toggle-key-vis").textContent = isPwd ? "Hide" : "Show";
    });

    $("btn-clear-api-key").addEventListener("click", () => {
      $("set-api-key").value = "";
      saveSettingsFromForm();
    });

    $("btn-save-settings").addEventListener("click", saveSettingsFromForm);
    $("btn-test-connection").addEventListener("click", handleTestConnection);

    $("btn-export-data").addEventListener("click", () => {
      const payload = Storage.exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sysnet-interviewer-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported progress & weak topics JSON backup!", "success");
    });

    $("btn-clear-history").addEventListener("click", () => {
      state.session = Storage.resetSession(true);
      renderTelemetryStats();
      renderLevelLadder();
      showToast("Cleared session history.", "success");
    });

    $("btn-factory-reset").addEventListener("click", () => {
      if (!global.confirm("Reset all saved history, weak topics, custom profile notes, and local settings?")) {
        return;
      }
      Storage.clearAllData();
      global.location.reload();
    });
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    applyTheme(Storage.loadTheme());

    state.settings = Storage.loadSettings();
    state.profile = Storage.loadProfile();
    state.session = Storage.loadSession();
    state.weakTopics = Storage.loadWeakTopics();

    $("select-tts-rate").value = String(state.settings.ttsRate || 1);
    $("select-lang-mode").value = state.session.langMode || "bilingual";

    renderGoalOptions();
    renderFocusAreas();
    renderPersonaOptions();
    renderLevelLadder();
    renderTelemetryStats();
    bindEvents();

    await AIClient.refreshInitialEngineStatus(state.settings);
    renderEngineStatus();

    await loadNextQuestion({ announce: false });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
