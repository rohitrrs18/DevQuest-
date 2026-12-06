import { describe, expect, it } from 'vitest';
import { getMissionById } from '@/data/missions';
import { evaluateProjectSubmission } from '@/missions/evaluation/evaluator';
import type { ProjectFileItem } from '@/types';

describe('Automated Mission Evaluation Engine', () => {
  it('fails incomplete HTML starter code and returns actionable hints', async () => {
    const mission = getMissionById('hv-01-semantic-tavern')!;
    const starterFiles: ProjectFileItem[] = mission.starterFiles.map((sf) => ({
      id: sf.path,
      projectId: 'test',
      path: sf.path,
      content: sf.content,
      language: sf.language,
      updatedAt: Date.now(),
    }));

    const result = await evaluateProjectSubmission({
      missionId: mission.id,
      projectId: 'test',
      files: starterFiles,
      tests: mission.acceptanceTests,
    });

    expect(result.passed).toBe(false);
    expect(result.score).toBeLessThan(70);
    expect(result.results.some((r) => !r.passed && Boolean(r.hint))).toBe(true);
  });

  it('passes valid semantic HTML solution for hv-01-semantic-tavern', async () => {
    const mission = getMissionById('hv-01-semantic-tavern')!;
    const solutionFiles: ProjectFileItem[] = [
      {
        id: 'index.html',
        projectId: 'test',
        path: 'index.html',
        language: 'html',
        updatedAt: Date.now(),
        content: `<!DOCTYPE html>
<html lang="en">
<body>
  <!-- Semantic noticeboard -->
  <header><h1>HTML Village Noticeboard</h1></header>
  <main>
    <article><h2>Quest 1</h2></article>
    <article><h2>Quest 2</h2></article>
  </main>
  <footer>Devoria Guild</footer>
</body>
</html>`,
      },
    ];

    const result = await evaluateProjectSubmission({
      missionId: mission.id,
      projectId: 'test',
      files: solutionFiles,
      tests: mission.acceptanceTests,
    });

    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.results.every((r) => r.passed)).toBe(true);
  });

  it('strips CSS comments so commented-out CSS solutions do not pass', async () => {
    const mission = getMissionById('cc-01-flexbox-plaza')!;
    const commentedCheatFiles: ProjectFileItem[] = [
      {
        id: 'styles.css',
        projectId: 'test',
        path: 'styles.css',
        language: 'css',
        updatedAt: Date.now(),
        content: `/* display: flex; justify-content: space-between; gap: 16px; */`,
      },
    ];

    const result = await evaluateProjectSubmission({
      missionId: mission.id,
      projectId: 'test',
      files: commentedCheatFiles,
      tests: mission.acceptanceTests,
    });

    expect(result.passed).toBe(false);
    expect(result.results.every((r) => !r.passed)).toBe(true);
  });
});
