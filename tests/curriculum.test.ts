import { describe, expect, it } from 'vitest';
import { COURSES } from '@/data/courses';
import { MISSIONS } from '@/data/missions';
import { REGIONS } from '@/data/regions';

describe('MVP Curriculum & World Dataset', () => {
  it('contains 13 regions with 3 playable initial regions', () => {
    expect(REGIONS).toHaveLength(13);
    const playable = REGIONS.filter((r) => r.playableInRelease);
    expect(playable.map((r) => r.id)).toEqual(['logic-village', 'html-village', 'css-city']);
  });

  it('contains >= 20 missions with required category quotas', () => {
    expect(MISSIONS.length).toBeGreaterThanOrEqual(20);
    expect(MISSIONS.filter((m) => m.category === 'coding').length).toBeGreaterThanOrEqual(5);
    expect(MISSIONS.filter((m) => m.category === 'debugging').length).toBeGreaterThanOrEqual(3);
    expect(MISSIONS.filter((m) => m.category === 'boss').length).toBeGreaterThanOrEqual(2);
    expect(MISSIONS.filter((m) => m.category === 'learning').length).toBeGreaterThanOrEqual(10);
  });

  it('includes all 6 initial courses with quiz assessments', () => {
    expect(COURSES).toHaveLength(6);
    for (const course of COURSES) {
      const lessons = course.modules.flatMap((m) => m.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(2);
      expect(lessons.some((l) => l.type === 'quiz' && (l.quiz?.length ?? 0) > 0)).toBe(true);
    }
  });
});
