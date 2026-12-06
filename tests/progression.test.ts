import { describe, expect, it } from 'vitest';
import { calculateLevelFromXp } from '@/data/progression';

describe('XP and Rank Progression', () => {
  it('starts at Level 1 Code Rookie with 0 XP', () => {
    const info = calculateLevelFromXp(0);
    expect(info.level).toBe(1);
    expect(info.rank).toBe('Code Rookie');
    expect(info.progressPercent).toBe(0);
  });

  it('advances levels and ranks monotonically as XP increases', () => {
    const lv2 = calculateLevelFromXp(120);
    expect(lv2.level).toBe(2);

    const junior = calculateLevelFromXp(300);
    expect(junior.level).toBeGreaterThanOrEqual(3);
    expect(junior.rank).toBe('Junior Coder');

    const master = calculateLevelFromXp(6000);
    expect(master.rank).toBe('Master Architect');
  });
});
