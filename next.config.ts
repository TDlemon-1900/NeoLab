import type { NextConfig } from "next";
import { existsSync } from "node:fs";

const config: NextConfig = {
  output: [".env", ".env.production"].some(existsSync) ? undefined : "standalone",
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
};

export default config;
