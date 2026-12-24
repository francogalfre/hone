export const MISSING_ADDRESS_MESSAGE =
  "Hone does not know its own address, so it cannot tell your agent where to send traces. VERCEL_PROJECT_PRODUCTION_URL is missing or not a plain host. Vercel sets it on every deployment; when running locally, set it by hand.";
export const MISSING_TOKEN_MESSAGE =
  "HONE_INGEST_TOKEN is missing or shorter than 32 characters in this deployment. Set it in your Vercel project and redeploy.";
export const INVALID_FORM_MESSAGE = "That form was not understood. Reload the page and try again.";
export const UNKNOWN_PROJECT_MESSAGE = "Choose a project from the list.";
export const NO_PROJECTS_MESSAGE =
  "This token sees no projects. Create a token whose scope includes the team that owns your agent.";
