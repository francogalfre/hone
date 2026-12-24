import type { ZodError } from "zod";

const FRONT_MATTER_FIELD = "frontMatter";
const FRONT_MATTER_LABEL = "front matter";

export function describeScorerIssues(fileName: string, error: ZodError): string {
  return error.issues
    .map((issue) => `${fileName}: ${describeField(issue.path)}: ${issue.message}`)
    .join("\n");
}

function describeField(path: PropertyKey[]): string {
  const [first, ...rest] = path;

  if (first !== FRONT_MATTER_FIELD) {
    return String(first);
  }

  if (rest.length === 0) {
    return FRONT_MATTER_LABEL;
  }

  return rest.map(String).join(".");
}
