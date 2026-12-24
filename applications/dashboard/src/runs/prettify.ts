const JSON_INDENTATION = 2;

export function prettifyJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, JSON_INDENTATION);
  } catch {
    return text;
  }
}
