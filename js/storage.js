/**
 * Persistent Client Storage (localStorage)
 * Persists session history, weak/bookmarked topics, editable candidate profile,
 * UI preferences, and optional local API key override.
 */
(function (global) {
  const STORAGE_KEYS = {
    SETTINGS: "sysnet_nvthanh_settings_v1",
    PROFILE: "sysnet_nvthanh_profile_v1",
    SESSION: "sysnet_nvthanh_session_v1",
    WEAK_TOPICS: "sysnet_nvthanh_weak_v1",
    THEME: "sysnet_nvthanh_theme_v1",
  };

  const DEFAULT_SETTINGS = {
    routingMode: "auto", // "auto" | "proxy" | "direct" | "mock"
    provider: "auto", // "auto" | "gemini" | "openai"
    apiKeyOverride: "",
    model: "",
    baseUrl: "",
    autoSaveWeak: true,
    autoTts: false,
    ttsRate: 1.0,
  };

  const DEFAULT_SESSION = {
    focusArea: "all",
    difficultyMode: "progressive", // "progressive" | "1" | "2" | "3" | "4"
    currentLevel: 1,
    streakAtLevel: 0,
    persona: "auto",
    interviewGoal: "sysnet-english", // "sysnet-english" | "infra-deepdive" | "it-infra-manager" | "cio-vision"
    langMode: "bilingual",
    questionNumber: 1,
    askedIds: [],
    history: [], // [{ id, timestamp, question, userAnswer, mode: 'eval'|'tutor', score, evaluation, mentor }]
  };

  function safeRead(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return clone(fallback);
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback)) {
        return Array.isArray(parsed) ? parsed : clone(fallback);
      }
      if (fallback && typeof fallback === "object") {
        return { ...clone(fallback), ...parsed };
      }
      return parsed;
    } catch {
      return clone(fallback);
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function loadSettings() {
    return safeRead(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }

  function saveSettings(settings) {
    return safeWrite(STORAGE_KEYS.SETTINGS, settings);
  }

  function loadProfile() {
    const defaultProfile = global.SysNetApp.Profile.cloneDefaultProfile();
    const stored = safeRead(STORAGE_KEYS.PROFILE, defaultProfile);
    if (!Array.isArray(stored.keyProjects) || stored.keyProjects.length === 0) {
      stored.keyProjects = defaultProfile.keyProjects;
    }
    return stored;
  }

  function saveProfile(profile) {
    return safeWrite(STORAGE_KEYS.PROFILE, profile);
  }

  function resetProfile() {
    const def = global.SysNetApp.Profile.cloneDefaultProfile();
    saveProfile(def);
    return def;
  }

  function loadSession() {
    return safeRead(STORAGE_KEYS.SESSION, DEFAULT_SESSION);
  }

  function saveSession(session) {
    // Cap history at 80 entries so localStorage stays lightweight
    const trimmed = {
      ...session,
      history: (session.history || []).slice(0, 80),
      askedIds: (session.askedIds || []).slice(-60),
    };
    return safeWrite(STORAGE_KEYS.SESSION, trimmed);
  }

  function resetSession(keepConfig = true) {
    const current = loadSession();
    const fresh = clone(DEFAULT_SESSION);
    if (keepConfig) {
      fresh.focusArea = current.focusArea;
      fresh.difficultyMode = current.difficultyMode;
      fresh.currentLevel =
        current.difficultyMode === "progressive"
          ? 1
          : Number(current.difficultyMode) || 1;
      fresh.persona = current.persona;
      fresh.interviewGoal = current.interviewGoal || "sysnet-english";
      fresh.langMode = current.langMode;
    }
    saveSession(fresh);
    return fresh;
  }

  function loadWeakTopics() {
    return safeRead(STORAGE_KEYS.WEAK_TOPICS, []);
  }

  function saveWeakTopics(items) {
    return safeWrite(STORAGE_KEYS.WEAK_TOPICS, items || []);
  }

  function upsertWeakTopic(question, reason, lastScore = null, mentorData = null) {
    const items = loadWeakTopics();
    const existingIdx = items.findIndex((item) => item.id === question.id);
    const now = new Date().toISOString();

    if (existingIdx >= 0) {
      const prev = items[existingIdx];
      const reasons = Array.from(new Set([...(prev.reasons || []), reason]));
      items[existingIdx] = {
        ...prev,
        question,
        reasons,
        lastScore: lastScore !== null ? lastScore : prev.lastScore,
        mentor: mentorData || prev.mentor || question.mentor || null,
        updatedAt: now,
      };
    } else {
      items.unshift({
        id: question.id,
        question,
        reasons: [reason],
        lastScore,
        mentor: mentorData || question.mentor || null,
        createdAt: now,
        updatedAt: now,
      });
    }

    saveWeakTopics(items);
    return items;
  }

  function removeWeakTopic(questionId) {
    const items = loadWeakTopics().filter((item) => item.id !== questionId);
    saveWeakTopics(items);
    return items;
  }

  function isWeakTopic(questionId) {
    return loadWeakTopics().some((item) => item.id === questionId);
  }

  function loadTheme() {
    try {
      return global.localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
    } catch {
      return "dark";
    }
  }

  function saveTheme(theme) {
    try {
      global.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }

  function exportAllData() {
    const settings = loadSettings();
    // Redact personal API key from exported JSON backup for safety
    const safeSettings = { ...settings, apiKeyOverride: settings.apiKeyOverride ? "[REDACTED]" : "" };
    return {
      exportedAt: new Date().toISOString(),
      app: "SysNet AI Interviewer — Nguyễn Viết Thành",
      profile: loadProfile(),
      session: loadSession(),
      weakTopics: loadWeakTopics(),
      settings: safeSettings,
    };
  }

  function clearAllData() {
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        global.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.Storage = {
    DEFAULT_SETTINGS,
    DEFAULT_SESSION,
    loadSettings,
    saveSettings,
    loadProfile,
    saveProfile,
    resetProfile,
    loadSession,
    saveSession,
    resetSession,
    loadWeakTopics,
    saveWeakTopics,
    upsertWeakTopic,
    removeWeakTopic,
    isWeakTopic,
    loadTheme,
    saveTheme,
    exportAllData,
    clearAllData,
  };
})(window);
