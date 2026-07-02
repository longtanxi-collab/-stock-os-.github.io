import { analyzeContent } from "@/lib/riskEngine";
import type { ContentType, Platform, RiskReport } from "@/types/risk";

export type BatchContentItem = {
  title: string;
  content: string;
};

export type AnalyzeBatchContentInput = {
  rawText: string;
  platform: Platform;
  contentType: ContentType;
};

export type AnalyzeBatchContentResult = {
  reports: RiskReport[];
  warnings: string[];
};

const MAX_BATCH_ITEMS = 20;
const titlePattern = /^标题\s*[:：]\s*(.*)$/;
const contentPattern = /^正文\s*[:：]\s*(.*)$/;

type WorkingItem = {
  title: string;
  contentLines: string[];
  touched: boolean;
};

function normalizeItem(item: WorkingItem): BatchContentItem {
  const content = item.contentLines.join("\n").trim();

  return {
    title: item.title.trim() || "未命名内容",
    content,
  };
}

function parseAllBatchItems(rawText: string): BatchContentItem[] {
  const normalizedText = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  if (!normalizedText.trim()) return [];

  const lines = normalizedText.split("\n");
  const items: BatchContentItem[] = [];
  let current: WorkingItem | null = null;
  let collectingContent = false;
  let hasStructuredMarker = false;

  for (const line of lines) {
    const titleMatch = line.match(titlePattern);
    const contentMatch = line.match(contentPattern);

    if (titleMatch) {
      hasStructuredMarker = true;

      if (current?.touched) {
        items.push(normalizeItem(current));
      }

      current = {
        title: titleMatch[1].trim(),
        contentLines: [],
        touched: true,
      };
      collectingContent = false;
      continue;
    }

    if (contentMatch) {
      hasStructuredMarker = true;

      if (!current) {
        current = {
          title: "",
          contentLines: [],
          touched: true,
        };
      }

      current.contentLines.push(contentMatch[1]);
      current.touched = true;
      collectingContent = true;
      continue;
    }

    if (current && collectingContent) {
      current.contentLines.push(line);
      current.touched = true;
    }
  }

  if (current?.touched) {
    items.push(normalizeItem(current));
  }

  if (!hasStructuredMarker) {
    return [
      {
        title: "未命名内容",
        content: normalizedText.trim(),
      },
    ];
  }

  return items;
}

export function parseBatchInput(rawText: string): BatchContentItem[] {
  return parseAllBatchItems(rawText).slice(0, MAX_BATCH_ITEMS);
}

export function analyzeBatchContent(
  input: AnalyzeBatchContentInput,
): AnalyzeBatchContentResult {
  const warnings: string[] = [];
  const allItems = parseAllBatchItems(input.rawText);

  if (allItems.length === 0) {
    warnings.push("未识别到可检测内容，请按“标题：”“正文：”格式输入。");
  }

  if (allItems.length > MAX_BATCH_ITEMS) {
    warnings.push(
      `本次最多检测 ${MAX_BATCH_ITEMS} 条内容，已自动取前 ${MAX_BATCH_ITEMS} 条。`,
    );
  }

  const reports = allItems
    .slice(0, MAX_BATCH_ITEMS)
    .map((item) =>
      analyzeContent({
        title: item.title,
        content: item.content,
        platform: input.platform,
        contentType: input.contentType,
      }),
    );

  return { reports, warnings };
}
