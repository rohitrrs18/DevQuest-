import { runInJsWorker } from '@/studio/runner/jsWorkerRunner';
import { runSqlQuery } from '@/studio/runner/sqlRunner';
import type {
  EvaluationBreakdown,
  MissionTestCase,
  ProjectFileItem,
  SubmissionRecord,
  TestCaseResult,
} from '@/types';

const RUBRIC_WEIGHTS = {
  functionality: 0.4,
  requirements: 0.2,
  quality: 0.15,
  edge_cases: 0.1,
  testing: 0.1,
  docs: 0.05,
} as const;

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function countComments(files: ProjectFileItem[]): number {
  let count = 0;
  for (const f of files) {
    const matches =
      f.content.match(/\/\/[^\n]+|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|--[^\n]+|#[^\n]+/g) ?? [];
    count += matches.length;
  }
  return count;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => deepEqual(item, b[i]));
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
    );
  }
  return false;
}

function parseHtmlDocument(files: ProjectFileItem[]): Document {
  const htmlFile =
    files.find((f) => f.path.toLowerCase() === 'index.html') ??
    files.find((f) => f.language === 'html');
  const parser = new DOMParser();
  return parser.parseFromString(htmlFile?.content ?? '', 'text/html');
}

async function evaluateSingleTest(
  test: MissionTestCase,
  files: ProjectFileItem[],
  doc: Document,
): Promise<TestCaseResult> {
  const targetFile = test.targetFile
    ? files.find((f) => f.path === test.targetFile)
    : files[0];
  const jsCombined = files
    .filter((f) => f.language === 'javascript' || f.language === 'typescript')
    .map((f) => f.content)
    .join('\n');
  const isTs = files.some((f) => f.language === 'typescript');

  switch (test.type) {
    case 'dom_exists': {
      const el = test.selector ? doc.querySelector(test.selector) : null;
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed: Boolean(el),
        message: el ? `Matched "${test.selector}".` : `Expected element "${test.selector}" not found.`,
        hint: test.hint,
      };
    }

    case 'dom_text_includes': {
      const el = test.selector ? doc.querySelector(test.selector) : null;
      const text = el?.textContent?.trim() ?? '';
      const expected = String(test.expected ?? '');
      const passed = Boolean(el) && text.toLowerCase().includes(expected.toLowerCase());
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed
          ? `Found "${expected}" inside "${test.selector}".`
          : `Expected "${test.selector}" text to include "${expected}" (got "${text || 'none'}").`,
        hint: test.hint,
      };
    }

    case 'dom_count_min': {
      const count = test.selector ? doc.querySelectorAll(test.selector).length : 0;
      const min = Number(test.expected ?? 1);
      const passed = count >= min;
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed
          ? `Found ${count} matching "${test.selector}" (>= ${min}).`
          : `Expected at least ${min} "${test.selector}" elements, found ${count}.`,
        hint: test.hint,
      };
    }

    case 'dom_attr': {
      const el = test.selector ? doc.querySelector(test.selector) : null;
      const attrName = String(test.expected ?? '');
      const hasAttr = Boolean(el && el.hasAttribute(attrName));
      const val = el?.getAttribute(attrName) ?? '';
      const nonEmptyOk = attrName === 'required' ? hasAttr : hasAttr && val.trim().length > 0 && val.trim() !== '#TODO';
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed: nonEmptyOk,
        message: nonEmptyOk
          ? `Attribute "${attrName}" verified on "${test.selector}".`
          : `Missing or empty "${attrName}" attribute on "${test.selector}".`,
        hint: test.hint,
      };
    }

    case 'css_contains':
    case 'css_rule_exists': {
      const cssContent = stripCssComments(
        targetFile?.content ?? files.filter((f) => f.language === 'css').map((f) => f.content).join('\n'),
      );
      const regex = new RegExp(test.pattern ?? '', 'is');
      const passed = regex.test(cssContent);
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed ? 'CSS requirement verified.' : `CSS pattern "${test.pattern}" not satisfied.`,
        hint: test.hint,
      };
    }

    case 'js_function_io': {
      if (!test.functionName) {
        return { testId: test.id, label: test.label, category: test.category, passed: false, message: 'Missing functionName.' };
      }
      const res = await runInJsWorker(jsCombined, {
        isTypeScript: isTs,
        functionTest: { functionName: test.functionName, args: test.args ?? [] },
      });
      if (!res.success) {
        return {
          testId: test.id,
          label: test.label,
          category: test.category,
          passed: false,
          message: `Runtime error: ${res.error}`,
          hint: test.hint,
        };
      }
      const passed = deepEqual(res.testOutput, test.expected);
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed
          ? `${test.functionName}(...) returned expected ${JSON.stringify(test.expected)}.`
          : `Expected ${JSON.stringify(test.expected)}, received ${JSON.stringify(res.testOutput)}.`,
        hint: test.hint,
      };
    }

    case 'js_console_includes': {
      const res = await runInJsWorker(jsCombined, { isTypeScript: isTs });
      if (!res.success) {
        return {
          testId: test.id,
          label: test.label,
          category: test.category,
          passed: false,
          message: `Runtime error: ${res.error}`,
          hint: test.hint,
        };
      }
      const expectedText = String(test.expected ?? '');
      const joined = res.logs.map((l) => l.message).join('\n');
      const passed = joined.toLowerCase().includes(expectedText.toLowerCase());
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed
          ? `Console output included "${expectedText}".`
          : `Expected console output to include "${expectedText}".`,
        hint: test.hint,
      };
    }

    case 'sql_query_match': {
      const sqlFile = targetFile ?? files.find((f) => f.language === 'sql');
      const res = await runSqlQuery(sqlFile?.content ?? '');
      if (!res.success) {
        return {
          testId: test.id,
          label: test.label,
          category: test.category,
          passed: false,
          message: `SQL Error: ${res.error}`,
          hint: test.hint,
        };
      }
      const passed = deepEqual(res.rows, test.expected);
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed
          ? `Query returned ${res.rows.length} matching rows.`
          : `Expected rows ${JSON.stringify(test.expected)}, got ${JSON.stringify(res.rows)}.`,
        hint: test.hint,
      };
    }

    case 'file_exists': {
      const exists = files.some((f) => f.path === test.targetFile);
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed: exists,
        message: exists ? `File ${test.targetFile} present.` : `Missing file ${test.targetFile}.`,
        hint: test.hint,
      };
    }

    case 'code_pattern': {
      const content = targetFile?.content ?? files.map((f) => f.content).join('\n');
      const regex = new RegExp(test.pattern ?? '', 'm');
      const passed = regex.test(content);
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed ? 'Required code pattern present.' : `Missing expected pattern "${test.pattern}".`,
        hint: test.hint,
      };
    }

    case 'code_no_pattern': {
      const content = targetFile?.content ?? files.map((f) => f.content).join('\n');
      const regex = new RegExp(test.pattern ?? '', 'm');
      const passed = !regex.test(content);
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed ? 'Disallowed pattern absent.' : `Remove disallowed pattern "${test.pattern}".`,
        hint: test.hint,
      };
    }

    case 'comments_min': {
      const targetList = targetFile ? [targetFile] : files;
      const count = countComments(targetList);
      const min = Number(test.expected ?? 1);
      const passed = count >= min;
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed,
        message: passed ? `Found ${count} documentation comment(s).` : `Add at least ${min} comment(s).`,
        hint: test.hint,
      };
    }

    default:
      return {
        testId: test.id,
        label: test.label,
        category: test.category,
        passed: false,
        message: 'Unsupported test type.',
      };
  }
}

function computeRubricBreakdown(results: TestCaseResult[], files: ProjectFileItem[]): EvaluationBreakdown {
  const categoryScore = (cat: MissionTestCase['category'], fallback: number): number => {
    const items = results.filter((r) => r.category === cat);
    if (items.length === 0) return fallback;
    const passed = items.filter((r) => r.passed).length;
    return Math.round((passed / items.length) * 100);
  };

  const hasNonEmptyCode = files.some((f) => f.content.trim().length > 20);
  const allPassed = results.length > 0 && results.every((r) => r.passed);
  const basePassRate =
    results.length > 0 ? Math.round((results.filter((r) => r.passed).length / results.length) * 100) : 0;

  const functionality = categoryScore('functionality', basePassRate);
  const requirements = categoryScore('requirements', basePassRate);
  const quality = categoryScore('quality', hasNonEmptyCode ? Math.max(70, basePassRate) : 0);
  const edgeCases = categoryScore('edge_cases', basePassRate);
  const testing = categoryScore('testing', allPassed ? 100 : basePassRate);
  const documentation = categoryScore('docs', countComments(files) > 0 ? 100 : 50);

  const totalScore = Math.round(
    functionality * RUBRIC_WEIGHTS.functionality +
      requirements * RUBRIC_WEIGHTS.requirements +
      quality * RUBRIC_WEIGHTS.quality +
      edgeCases * RUBRIC_WEIGHTS.edge_cases +
      testing * RUBRIC_WEIGHTS.testing +
      documentation * RUBRIC_WEIGHTS.docs,
  );

  return {
    functionality,
    requirements,
    codeQuality: quality,
    edgeCases,
    testing,
    documentation,
    totalScore,
  };
}

export async function evaluateProjectSubmission(params: {
  missionId: string;
  projectId: string;
  files: ProjectFileItem[];
  tests: MissionTestCase[];
}): Promise<SubmissionRecord> {
  const doc = parseHtmlDocument(params.files);
  const results: TestCaseResult[] = [];

  for (const test of params.tests) {
    results.push(await evaluateSingleTest(test, params.files, doc));
  }

  const breakdown = computeRubricBreakdown(results, params.files);
  const functionalityFailures = results.filter(
    (r) => r.category === 'functionality' && !r.passed,
  ).length;
  const anyFailure = results.some((r) => !r.passed);

  // Strict pass condition: >= 70% weighted score AND zero failed core functionality or acceptance tests
  const passed = breakdown.totalScore >= 70 && functionalityFailures === 0 && !anyFailure;

  return {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    missionId: params.missionId,
    projectId: params.projectId,
    score: breakdown.totalScore,
    passed,
    breakdown,
    results,
    submittedAt: Date.now(),
  };
}
