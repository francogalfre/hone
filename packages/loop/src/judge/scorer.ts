import { parseDocument } from "yaml";

import {
  BYTE_ORDER_MARK,
  FRONT_MATTER_PATTERN,
  WINDOWS_LINE_ENDING_PATTERN,
} from "@hone/loop/judge/patterns";
import { describeScorerIssues } from "@hone/loop/judge/issues";
import { scorerDocumentSchema } from "@hone/loop/judge/schema";
import { computeScorerVersion } from "@hone/loop/judge/version";
import type { ParseScorerRequest, Scorer } from "@hone/loop/judge/schema";
import type { JsonValue } from "@hone/sdk/json/schema";

const MAXIMUM_ALIAS_COUNT = 0;

export function parseScorer(request: ParseScorerRequest): Scorer {
  const text = normalizeText(request.content);
  const match = FRONT_MATTER_PATTERN.exec(text);

  if (!match) {
    throw new Error(`${request.fileName}: front matter: the file must start with a --- block`);
  }

  const frontMatter = readYaml(request.fileName, match[1] ?? "");
  const parsed = scorerDocumentSchema.safeParse({ frontMatter, body: match[2] ?? "" });

  if (!parsed.success) {
    throw new Error(describeScorerIssues(request.fileName, parsed.error));
  }

  const rubric = parsed.data.body.trim();
  const version = computeScorerVersion({ ...parsed.data.frontMatter, rubric });

  return { fileName: request.fileName, ...parsed.data.frontMatter, rubric, version };
}

function normalizeText(content: string): string {
  const withoutMark = content.startsWith(BYTE_ORDER_MARK) ? content.slice(1) : content;

  return withoutMark.replace(WINDOWS_LINE_ENDING_PATTERN, "\n");
}

function readYaml(fileName: string, yamlText: string): JsonValue {
  const document = parseDocument(yamlText);
  const [firstError] = document.errors;

  if (firstError) {
    throw new Error(`${fileName}: front matter: invalid YAML, ${firstError.message}`);
  }

  try {
    const frontMatter: JsonValue = document.toJS({ maxAliasCount: MAXIMUM_ALIAS_COUNT });

    return frontMatter;
  } catch (error) {
    throw new Error(`${fileName}: front matter: YAML aliases are not allowed`, { cause: error });
  }
}
