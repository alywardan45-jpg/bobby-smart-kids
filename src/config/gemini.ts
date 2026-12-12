// Gemini API key is injected at build time (VITE_GEMINI_API_KEY) from .env.local or GitHub Actions secrets.
export const BUILTIN_GEMINI_API_KEY: string = (import.meta.env?.VITE_GEMINI_API_KEY as string | undefined) ?? '';
