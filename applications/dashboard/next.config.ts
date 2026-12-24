import type { NextConfig } from "next";

const nextConfiguration: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@hone/sdk", "@hone/database"],
  async headers() {
    return [{ source: "/github", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};

export default nextConfiguration;
