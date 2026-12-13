/**
 * Runtime API Key & Routing Configuration
 *
 * Security Guideline:
 * - Locally, you may attach a key via env vars, untracked `js/local-config.js`,
 *   or browser `localStorage` override inside the Settings panel.
 * - For public deployments (e.g., Vercel), NEVER commit secrets into client bundles:
 *   keep CONFIGURED_API_KEY as "YOUR_API_KEY_HERE" and route requests through `/api/interview`
 *   which reads server-side environment variables (`INTERVIEWER_API_KEY`).
 */
(function (global) {
  const process =
    typeof global.process !== "undefined" && global.process && global.process.env
      ? global.process
      : { env: {} };

  const CONFIGURED_API_KEY =
    process.env.NEXT_PUBLIC_INTERVIEWER_API_KEY ||
    process.env.VITE_INTERVIEWER_API_KEY ||
    "YOUR_API_KEY_HERE";

  const PLACEHOLDER_KEY = "YOUR_API_KEY_HERE";

  function isValidKeyValue(key) {
    if (!key || typeof key !== "string") return false;
    const trimmed = key.trim();
    return trimmed.length >= 10 && trimmed !== PLACEHOLDER_KEY;
  }

  function isLocalEnvironment() {
    const loc = global.location;
    if (!loc) return true;
    if (loc.protocol === "file:") return true;
    const host = (loc.hostname || "").toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "[::1]" ||
      host.endsWith(".local")
    );
  }

  function detectProvider(apiKey, explicitProvider) {
    if (explicitProvider && explicitProvider !== "auto") {
      return explicitProvider;
    }
    const key = (apiKey || "").trim();
    if (key.startsWith("AIza") || key.startsWith("AQ.")) return "gemini";
    if (
      key.startsWith("sk-") ||
      key.startsWith("gsk_") ||
      key.startsWith("xai-")
    ) {
      return "openai";
    }
    return "gemini";
  }

  function getDefaultModel(provider) {
    return provider === "openai" ? "gpt-4o-mini" : "gemini-3.5-flash-lite";
  }

  function getRuntimeLocalConfig() {
    return global.__SYSNET_LOCAL_CONFIG__ || {};
  }

  /**
   * Resolves effective runtime settings combining:
   * 1. Browser localStorage override (Settings UI)
   * 2. Untracked local-config.js (local testing only)
   * 3. CONFIGURED_API_KEY runtime slot
   */
  function resolveEffectiveConfig(savedSettings) {
    const s = savedSettings || {};
    const localFileCfg = getRuntimeLocalConfig();

    const lsKey = (s.apiKeyOverride || "").trim();
    const fileKey = (localFileCfg.apiKey || "").trim();
    const envKey = (CONFIGURED_API_KEY || "").trim();

    let effectiveKey = "";
    let keySource = "none";

    if (isValidKeyValue(lsKey)) {
      effectiveKey = lsKey;
      keySource = "localStorage";
    } else if (isValidKeyValue(fileKey)) {
      effectiveKey = fileKey;
      keySource = "local-config.js";
    } else if (isValidKeyValue(envKey)) {
      effectiveKey = envKey;
      keySource = "runtime-env";
    }

    const providerPref = s.provider || localFileCfg.provider || "auto";
    const provider = detectProvider(effectiveKey, providerPref);
    const model =
      (s.model || localFileCfg.model || "").trim() || getDefaultModel(provider);
    const baseUrl =
      (s.baseUrl || localFileCfg.baseUrl || "").trim() ||
      "https://api.openai.com/v1";
    const routingMode = s.routingMode || "auto";
    const isLocal = isLocalEnvironment();

    return {
      apiKey: effectiveKey,
      hasLocalKey: Boolean(effectiveKey),
      keySource,
      providerPref,
      provider,
      model,
      baseUrl,
      routingMode,
      isLocal,
      proxyEndpoint: "/api/interview",
      placeholderKey: PLACEHOLDER_KEY,
    };
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.Config = {
    CONFIGURED_API_KEY,
    PLACEHOLDER_KEY,
    isValidKeyValue,
    isLocalEnvironment,
    detectProvider,
    getDefaultModel,
    resolveEffectiveConfig,
  };
})(window);
