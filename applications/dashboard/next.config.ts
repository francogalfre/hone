import type { NextConfig } from "next";
import { withWorkflow } from "workflow/next";

const SCORER_FILES = "../../packages/loop/scorers/*.md";

export const nextConfiguration: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@hone/sdk", "@hone/database", "@hone/loop"],
  outputFileTracingIncludes: {
    "/.well-known/workflow/v1/flow": [SCORER_FILES],
    "/runs/[id]": [SCORER_FILES],
  },
  async headers() {
    return [{ source: "/github", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};

export default withWorkflow(nextConfiguration);
