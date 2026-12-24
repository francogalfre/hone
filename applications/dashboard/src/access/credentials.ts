const BASIC_HEADER_PATTERN = /^basic +(\S+)$/i;
const USER_PASSWORD_SEPARATOR = ":";

export function readPasswordFromHeader(authorizationHeader: string | null): string | null {
  if (authorizationHeader === null) {
    return null;
  }

  const match = BASIC_HEADER_PATTERN.exec(authorizationHeader);

  if (match === null || match[1] === undefined) {
    return null;
  }

  const decoded = Buffer.from(match[1], "base64").toString("utf8");
  const separatorIndex = decoded.indexOf(USER_PASSWORD_SEPARATOR);

  if (separatorIndex === -1) {
    return null;
  }

  return decoded.slice(separatorIndex + 1);
}
