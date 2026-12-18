export const baseURL = 'https://api.github.com/users';
export const reposBaseURL = "https://api.github.com/repos";

export const FRAMEWORKS: Record<string, string> = {
  react: "React",
  next: "Next.js",
  express: "Express",
  vue: "Vue",
  angular: "Angular",
  svelte: "Svelte",
  "@angular/core": "Angular",
};

export const TOOLS: Record<string, string> = {
  // Styling
  tailwindcss: "Tailwind CSS",

  // Testing
  jest: "Jest",
  vitest: "Vitest",
  "@playwright/test": "Playwright",
  cypress: "Cypress",

  // Build tools
  webpack: "Webpack",
  vite: "Vite",
  turbopack: "Turbopack",

  // Code quality
  eslint: "ESLint",
  prettier: "Prettier",

  // Type checking
  typescript: "TypeScript",

  // Icons
  "lucide-react": "Lucide",
};

export const MAX_SOURCE_FILES = 20;

export const EXCLUDED_DIRECTORIES = [
  "node_modules",
  "dist",
  "build",
  ".next",
  "coverage",
];

export const SOURCE_FILE_EXTENSIONS = [
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
];

export const PRIORITY_DIRECTORIES = [
  "src",
  "app",
  "components",
  "backend",
  "frontend",
  "tests",
];

export const MAX_FILE_CONTENT_LENGTH = 10_000;

export const MAX_REPOSITORY_CONTENT_LENGTH = 50_000;