import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests', workers: 2, retries: 0, timeout: 150_000, use: { baseURL: process.env.BASE_URL, headless: true } });
