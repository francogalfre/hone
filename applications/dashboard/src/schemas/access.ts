export type AccessRequest = {
  pathname: string;
  authorizationHeader: string | null;
  password: string | undefined;
};

export type AccessDecision = "allowed" | "unauthorized" | "unavailable";
