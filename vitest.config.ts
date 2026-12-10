import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // swc, not the default transform: Nest's DI reads the decorator metadata (emitDecoratorMetadata)
  plugins: [swc.vite()],
  test: {
    environment: "node",
    include: ["src/**/*.unit.spec.ts", "src/**/*.integration.spec.ts"],
    // the integration suites share one queue server: one file at a time
    fileParallelism: false,
    // the integration suites wait for messages on a real queue server; their hooks create the queues (jest's
    // testTimeout covered hooks too, vitest has its own hookTimeout)
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
