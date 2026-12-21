export const baseURL = 'https://api.github.com/users';
export const reposBaseURL = "https://api.github.com/repos";

export const FRAMEWORKS: Record<string, string> = {
  // JavaScript / TypeScript
  react: "React",
  next: "Next.js",
  express: "Express",
  vue: "Vue",
  angular: "Angular",
  "@angular/core": "Angular",
  svelte: "Svelte",
  "@sveltejs/kit": "SvelteKit",
  "@nestjs/core": "NestJS",
  nuxt: "Nuxt",
  "@remix-run/react": "Remix",

  // Python
  django: "Django",
  flask: "Flask",
  fastapi: "FastAPI",

  // Java
  spring: "Spring",
  "spring-boot": "Spring Boot",

  // PHP
  laravel: "Laravel",
  symfony: "Symfony",

  // Ruby
  rails: "Ruby on Rails",

  // .NET
  "microsoft.aspnetcore.app": "ASP.NET Core",

  // Go
  gin: "Gin",
  "github.com/labstack/echo/v4": "Echo",
};

export const TOOLS: Record<string, string> = {
  // Styling
  tailwindcss: "Tailwind CSS",
  sass: "Sass",

  // Testing
  jest: "Jest",
  vitest: "Vitest",
  "@playwright/test": "Playwright",
  cypress: "Cypress",
  pytest: "Pytest",

  // Build tools
  webpack: "Webpack",
  vite: "Vite",
  turbopack: "Turbopack",
  esbuild: "esbuild",

  // Code quality
  eslint: "ESLint",
  prettier: "Prettier",
  ruff: "Ruff",
  black: "Black",

  // Type checking
  typescript: "TypeScript",
  mypy: "Mypy",

  // Databases / ORMs
  prisma: "Prisma",
  drizzle: "Drizzle ORM",
  mongoose: "Mongoose",
  sequelize: "Sequelize",
  sqlalchemy: "SQLAlchemy",

  // Containers / CI
  docker: "Docker",
  "github-actions": "GitHub Actions",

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
  // JavaScript / TypeScript
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".mjs",
  ".cjs",
  ".mts",
  ".cts",

  // Web
  ".html",
  ".css",
  ".scss",
  ".vue",
  ".svelte",

  // Python
  ".py",

  // Java / JVM
  ".java",
  ".kt",
  ".kts",
  ".scala",

  // C / C++
  ".c",
  ".h",
  ".cpp",
  ".hpp",
  ".cc",
  ".hh",

  // Other popular languages
  ".cs",
  ".go",
  ".rs",
  ".php",
  ".rb",
  ".swift",
  ".dart",
  ".ex",
  ".exs",
  ".lua",
  ".r",
  ".sql",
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