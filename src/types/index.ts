export type Period =
  | "1 month"
  | "3 months"
  | "6 months"
  | "1 year"
  | "All time";

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  default_branch: string;
  fork: boolean;
  parent?: {
    full_name: string;
  };
}

export interface ProjectAnalysis {
  repoId: number;
  name: string;
  description: string | null;
  createdAt: string;
  languages: string[];
  dependencies: string[];
  devDependencies: string[];
  frameworks: string[];
  tools: string[];
  concepts: ExploredConcept[];
  sourceFiles: SourceFile[];
  htmlUrl: string;
  defaultBranch: string;
}

export interface GitHubTreeItem {
  path: string;
  type: "blob" | "tree";
}

export interface GitHubTreeResponse {
  tree: GitHubTreeItem[];
  truncated: boolean;
}

export interface GitHubFileResponse {
  name: string;
  path: string;
  type: string;
  encoding: string;
  content: string;
}

export interface SourceFile {
  path: string;
  content: string | null;
}

export interface ExploredConcept {
  name: string;
  description: string;
  evidence: string[];
}