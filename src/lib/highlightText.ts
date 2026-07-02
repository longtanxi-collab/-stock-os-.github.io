import type { RiskIssue, RiskLevel } from "@/types/risk";

export type HighlightTextPart = {
  text: string;
  isRisk: boolean;
  level?: RiskLevel;
  issueTitle?: string;
};

type MatchRange = {
  start: number;
  end: number;
  level: RiskLevel;
  issueTitle: string;
};

const ignoredMatchedText = new Set([
  "标题和正文为空",
  "未发现 AI 生成内容标识",
]);

function extractTerms(issue: RiskIssue) {
  return issue.matchedText
    .split("、")
    .map((item) => item.trim())
    .filter((item) => item && !ignoredMatchedText.has(item));
}

function findMatches(text: string, issues: readonly RiskIssue[]) {
  const normalizedText = text.toLocaleLowerCase();
  const ranges: MatchRange[] = [];

  for (const issue of issues) {
    for (const term of extractTerms(issue)) {
      const normalizedTerm = term.toLocaleLowerCase();
      let start = normalizedText.indexOf(normalizedTerm);

      while (start !== -1) {
        ranges.push({
          start,
          end: start + term.length,
          level: issue.level,
          issueTitle: issue.title,
        });
        start = normalizedText.indexOf(normalizedTerm, start + term.length);
      }
    }
  }

  return ranges
    .sort((a, b) => {
      if (a.start !== b.start) return a.start - b.start;
      return b.end - b.start - (a.end - a.start);
    })
    .reduce<MatchRange[]>((accepted, range) => {
      const overlaps = accepted.some(
        (item) => range.start < item.end && range.end > item.start,
      );

      if (!overlaps) {
        accepted.push(range);
      }

      return accepted;
    }, [])
    .sort((a, b) => a.start - b.start);
}

export function highlightRiskText(
  text: string,
  issues: readonly RiskIssue[],
): HighlightTextPart[] {
  if (!text) return [];

  const ranges = findMatches(text, issues);
  if (ranges.length === 0) {
    return [{ text, isRisk: false }];
  }

  const parts: HighlightTextPart[] = [];
  let cursor = 0;

  for (const range of ranges) {
    if (range.start > cursor) {
      parts.push({
        text: text.slice(cursor, range.start),
        isRisk: false,
      });
    }

    parts.push({
      text: text.slice(range.start, range.end),
      isRisk: true,
      level: range.level,
      issueTitle: range.issueTitle,
    });
    cursor = range.end;
  }

  if (cursor < text.length) {
    parts.push({
      text: text.slice(cursor),
      isRisk: false,
    });
  }

  return parts;
}
