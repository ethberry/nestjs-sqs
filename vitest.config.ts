import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // swc, not the default transform: Nest's DI reads the decorator metadata (emitDecoratorMetadata)
  plugins: [swc.vite()],
  test: {
    environment: "node",
    reporters: ["verbose"],
    include: ["src/**/*.unit.spec.ts", "src/**/*.integration.spec.ts"],
    // the integration suites share one queue server: one file at a time
    fileParallelism: false,
  },
});
