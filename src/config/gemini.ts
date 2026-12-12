// Gemini API key injected at build time (VITE_GEMINI_API_KEY) from GitHub Actions
// secrets or .env.local. Restored per operator decision so the voice assistant
// works on static hosting (GitHub Pages) where no token-broker backend runs.
export const BUILTIN_GEMINI_API_KEY: string = (import.meta.env?.VITE_GEMINI_API_KEY as string | undefined) ?? '';
