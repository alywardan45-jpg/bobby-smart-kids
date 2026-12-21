/**
 * Read-aloud E2E — narration is ElevenLabs-backed now (no browser voices),
 * so this entry point runs the full ElevenLabs voice suite: story narration
 * ar/en, pause/resume/replay, language toggle, tap-a-word, and the voice
 * assistant, all against the real backend + a mock ElevenLabs API.
 *
 * Usage: npm run build && node tests/e2e/reader-speech.mjs
 */
import { spawn } from 'node:child_process';

const child = spawn(process.execPath, ['tests/e2e/elevenlabs-voice.mjs'], { stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 1));
