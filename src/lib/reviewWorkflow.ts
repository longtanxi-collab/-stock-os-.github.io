import type { ReviewItem, RiskReport } from "@/types/risk";

export type ApplyReviewItemsInput = {
  title: string;
  content: string;
  reviewItems: ReviewItem[];
};

export type ApplyReviewItemsResult = {
  finalTitle: string;
  finalContent: string;
};

function replaceAllText(value: string, original: string, replacement: string) {
  return value.split(original).join(replacement);
}

function adoptedText(item: ReviewItem) {
  if (item.status === "accepted") return item.suggestion;
  if (item.status === "edited") return item.editedText?.trim() ?? "";
  return item.original;
}

function createStableReviewId(original: string, index: number) {
  const normalized = original.replace(/\s+/g, "-").slice(0, 24);
  return `review-${index}-${normalized || "item"}`;
}

export function createReviewItems(report: RiskReport): ReviewItem[] {
  const changedItems = report.changedItems ?? [];

  return changedItems.map((item, index) => ({
    id: createStableReviewId(item.original, index),
    original: item.original,
    suggestion: item.replacement,
    reason: item.reason,
    status: "pending",
  }));
}

export function applyReviewItemsToText(
  input: ApplyReviewItemsInput,
): ApplyReviewItemsResult {
  let finalTitle = input.title;
  let finalContent = input.content;

  for (const item of input.reviewItems) {
    const replacement = adoptedText(item);
    const shouldReplace =
      item.status === "accepted" ||
      item.status === "edited" ||
      item.status === "ignored" ||
      item.status === "pending";

    if (!shouldReplace || !item.original) continue;

    const titleHasOriginal = finalTitle.includes(item.original);
    const contentHasOriginal = finalContent.includes(item.original);

    finalTitle = replaceAllText(finalTitle, item.original, replacement);
    finalContent = replaceAllText(finalContent, item.original, replacement);

    if (
      (item.status === "accepted" || item.status === "edited") &&
      !titleHasOriginal &&
      !contentHasOriginal &&
      item.original.includes("未发现")
    ) {
      finalContent = finalContent
        ? `${finalContent}\n\n${replacement}`
        : replacement;
    }
  }

  return {
    finalTitle,
    finalContent,
  };
}
