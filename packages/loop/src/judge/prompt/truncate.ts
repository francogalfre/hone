const HIGH_SURROGATE_START = 0xd800;
const HIGH_SURROGATE_END = 0xdbff;
const LOW_SURROGATE_START = 0xdc00;
const LOW_SURROGATE_END = 0xdfff;

export function truncateText(text: string, capInCharacters: number): string {
  if (text.length <= capInCharacters) {
    return text;
  }

  const headEnd = findHeadEnd(text, Math.ceil(capInCharacters / 2));
  const tailStart = findTailStart(text, text.length - Math.floor(capInCharacters / 2));
  const cutCharacterCount = tailStart - headEnd;

  return `${text.slice(0, headEnd)}[truncated, ${cutCharacterCount} characters cut]${text.slice(tailStart)}`;
}

export function findTextCap(lengths: number[], budgetInCharacters: number): number {
  const sortedLengths = lengths.toSorted((first, second) => first - second);
  let remainingBudget = budgetInCharacters;

  for (const [index, length] of sortedLengths.entries()) {
    const fairShare = Math.floor(remainingBudget / (sortedLengths.length - index));

    if (length > fairShare) {
      return fairShare;
    }

    remainingBudget -= length;
  }

  return Number.POSITIVE_INFINITY;
}

function findHeadEnd(text: string, wantedEnd: number): number {
  const lastKeptCode = text.charCodeAt(wantedEnd - 1);
  const splitsPair = lastKeptCode >= HIGH_SURROGATE_START && lastKeptCode <= HIGH_SURROGATE_END;

  return splitsPair ? wantedEnd - 1 : wantedEnd;
}

function findTailStart(text: string, wantedStart: number): number {
  const firstKeptCode = text.charCodeAt(wantedStart);
  const splitsPair = firstKeptCode >= LOW_SURROGATE_START && firstKeptCode <= LOW_SURROGATE_END;

  return splitsPair ? wantedStart + 1 : wantedStart;
}
