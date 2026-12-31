import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // CLAUDE.md holds the project rules; without these two, `next dev` writes an AGENTS.md of its own.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
