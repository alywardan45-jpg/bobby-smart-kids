import { describe, expect, it } from 'vitest';
import { EPISODES } from '../../src/features/episodes/episodesData';

describe('Bobby episodes library', () => {
  it('has unique standalone episodes with covers and end questions', () => {
    const ids = new Set(EPISODES.map((e) => e.id));
    expect(ids.size).toBe(EPISODES.length);
    for (const ep of EPISODES) {
      expect(ep.titleAr.length).toBeGreaterThan(3);
      expect(ep.descriptionAr.length).toBeGreaterThan(10);
      expect(ep.coverImage).toContain('./assets/');
      expect(ep.question.choicesAr.length).toBeGreaterThanOrEqual(3);
      expect(ep.question.correctIndex).toBeLessThan(ep.question.choicesAr.length);
      expect(ep.rewardPoints).toBeGreaterThan(0);
    }
  });

  it('first episode ships a real video file path', () => {
    const first = EPISODES[0];
    expect(first.videoUrl).toBe('./assets/episodes/episode-1-moon-garden.mp4');
    expect(first.posterImage).toContain('episode-1-poster');
  });
});
