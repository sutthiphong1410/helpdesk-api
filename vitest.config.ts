import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: parse(readFileSync(".env.test")), // ใช้ค่าจาก .env.test
    fileParallelism: false,
  },
});