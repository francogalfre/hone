import type { NextConfig } from "next";

const nextConfiguration: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@hone/sdk", "@hone/database"],
};

export default nextConfiguration;
