const WORD_SEPARATOR_PATTERN = /[-_]/g;

const SECRET_KEYS = new Set([
  "accesstoken",
  "apikey",
  "authorization",
  "authtoken",
  "clientsecret",
  "cookie",
  "idtoken",
  "jwt",
  "passwd",
  "password",
  "privatekey",
  "refreshtoken",
  "secret",
  "setcookie",
  "token",
  "xapikey",
]);

export function isSecretKey(key: string): boolean {
  return SECRET_KEYS.has(key.replace(WORD_SEPARATOR_PATTERN, "").toLowerCase());
}
