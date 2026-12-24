import { FORBIDDEN_ASSET_FRAGMENTS, OPEN_ASSET_PREFIX, OPEN_PATHS } from "@/access/paths";

export function isOpenPath(pathname: string): boolean {
  if (OPEN_PATHS.includes(pathname)) {
    return true;
  }

  return isStaticAssetPath(pathname);
}

function isStaticAssetPath(pathname: string): boolean {
  if (!pathname.startsWith(OPEN_ASSET_PREFIX)) {
    return false;
  }

  return !FORBIDDEN_ASSET_FRAGMENTS.some((fragment) => pathname.includes(fragment));
}
