import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // next dev would otherwise write its own block into AGENTS.md when an AI coding agent runs it.
  agentRules: false,
};

export default nextConfig;
