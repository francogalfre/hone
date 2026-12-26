import { ALWAYS_SHOWN_LAST_ENTRIES } from "@hone/loop/judge/prompt/limits";
import type { DescribeEntriesRequest, OmittedGap } from "@hone/loop/judge/prompt/schema";

export function describeKeptEntries<Entry, Described, Omitted>(
  request: DescribeEntriesRequest<Entry, Described, Omitted>,
): (Described | Omitted)[] {
  const { entries, describe, describeGap, isFailed } = request;
  const keptIndexes = chooseKeptIndexes(request);
  const described: (Described | Omitted)[] = [];
  let gap: OmittedGap = { entryCount: 0, failedEntryCount: 0 };

  for (const [index, entry] of entries.entries()) {
    if (!keptIndexes.has(index)) {
      gap = {
        entryCount: gap.entryCount + 1,
        failedEntryCount: gap.failedEntryCount + (isFailed(entry) ? 1 : 0),
      };

      continue;
    }

    if (gap.entryCount > 0) {
      described.push(describeGap(gap));
      gap = { entryCount: 0, failedEntryCount: 0 };
    }

    described.push(describe(entry));
  }

  if (gap.entryCount > 0) {
    described.push(describeGap(gap));
  }

  return described;
}

function chooseKeptIndexes<Entry, Described, Omitted>(
  request: DescribeEntriesRequest<Entry, Described, Omitted>,
): Set<number> {
  const { entries, maximumShown, isFailed } = request;
  const lastIndex = entries.length - 1;
  const priorityFlags = entries.map(
    (entry, index) => isFailed(entry) || lastIndex - index < ALWAYS_SHOWN_LAST_ENTRIES,
  );

  const indexesByPriority = entries
    .map((_, index) => index)
    .toSorted((first, second) => {
      if (priorityFlags[first] !== priorityFlags[second]) {
        return priorityFlags[first] ? -1 : 1;
      }

      const distanceFirst = priorityFlags[first] ? 0 : Math.min(first, lastIndex - first);
      const distanceSecond = priorityFlags[second] ? 0 : Math.min(second, lastIndex - second);

      return distanceFirst - distanceSecond || second - first;
    });

  return new Set(indexesByPriority.slice(0, maximumShown));
}
