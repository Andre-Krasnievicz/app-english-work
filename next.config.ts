import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // PGlite ships WebAssembly files and pg uses native-style requires: load them from node_modules as-is.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  // Migrations are read at runtime, so include them in the server bundle.
  outputFileTracingIncludes: { "/api/**/*": ["./drizzle/**/*"] },
};

export default nextConfig;
