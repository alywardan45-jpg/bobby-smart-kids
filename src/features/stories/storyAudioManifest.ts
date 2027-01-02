// Stories with pre-generated Arabic narration in the project owner's cloned
// voice. Files live at public/assets/audio/<story-id>/ar/page-<n>.mp3.
// Add a story id here only after ALL its Arabic page files are uploaded;
// the reader falls back to TTS (Sarah/Hamed) for anything not listed.
export const OWNER_VOICE_STORIES_AR: ReadonlySet<string> = new Set([
  'story-moon-garden',
  'story-pink-cloud-crown',
  'story-wishing-star',
  'story-rainbow-bridge',
  'story-crystal-lake',
  'story-flying-library',
  'story-nono-carrots',
  'story-soso-swim',
  'story-mishmish-ball',
  'story-bibo-animals',
  'story-lulu-colors',
  'story-mimo-feelings',
  'story-tortoise-hare',
  'story-crow-pitcher',
  'story-fox-grapes',
  'story-ant-grasshopper',
  'story-boy-wolf',
  'story-bobby-star',
  'story-lighthouse-key',
  'story-clockmaker-apprentice',
  'story-desert-star-map',
  'story-island-seven-winds',
  'story-ancient-library-code',
]);

export function ownerVoiceAudioUrl(storyId: string, pageNumber: number): string {
  return `./assets/audio/${storyId}/ar/page-${pageNumber}.mp3`;
}
