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