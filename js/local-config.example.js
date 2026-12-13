/**
 * Optional local-only runtime config override.
 * Copy this file to `js/local-config.js` (gitignored) if you want to attach
 * an API key locally without entering it in the Settings UI.
 *
 * WARNING: Never commit `js/local-config.js` to a public git repository!
 */
window.__SYSNET_LOCAL_CONFIG__ = {
  apiKey: "YOUR_API_KEY_HERE",
  provider: "auto", // "auto" | "gemini" | "openai"
  model: "", // e.g. "gemini-3.5-flash-lite" or "gpt-4o-mini"
  baseUrl: "", // Optional OpenAI-compatible base URL
};
