import type {
    GitHubTreeResponse,
    ProjectAnalysis,
    SourceFile,
} from "@/types";

import {
    MAX_FILE_CONTENT_LENGTH,
    MAX_REPOSITORY_CONTENT_LENGTH,
} from "@/constants";

import selectSourceFiles from "@/utils/selectSourceFiles";
import containsSensitiveData from "@/utils/containsSensitiveData";
import detectFrameworks from "@/utils/detectFrameworks";
import detectTools from "@/utils/detectTools";

export type RepositoryInput = {
    id: number;
    name: string;
    htmlUrl: string;
    description: string | null;
    createdAt: string;
    defaultBranch: string;
};

export default async function analyzeRepository(
    username: string,
    repo: RepositoryInput,
    scanToken: string
): Promise<ProjectAnalysis> {
    const languagesResponse = await fetch(
        `/api/github?username=${encodeURIComponent(username)}&resource=languages&repo=${encodeURIComponent(repo.name)}`,
        {
            headers: {
                "x-git-back-scan-token": scanToken,
            },
        }
    );

    if (!languagesResponse.ok) {
        const errorData = await languagesResponse.json();
        throw new Error(
            errorData.error || "Failed to fetch repository languages."
        );
    }

    const languages: Record<string, number> = await languagesResponse.json();

    const treeResponse = await fetch(
        `/api/github?username=${encodeURIComponent(username)}&resource=tree&repo=${encodeURIComponent(repo.name)}&branch=${encodeURIComponent(repo.defaultBranch)}`,
        {
            headers: {
                "x-git-back-scan-token": scanToken,
            },
        }
    );

    if (!treeResponse.ok) {
        const errorData = await treeResponse.json();
        throw new Error(errorData.error || "Failed to fetch repository tree.");
    }

    const tree: GitHubTreeResponse = await treeResponse.json();

    const filePaths = tree.tree
        .filter((item) => item.type === "blob")
        .map((item) => item.path);

    const sourceFiles = selectSourceFiles(filePaths);

    const sourceFileContents: SourceFile[] = await Promise.all(
        sourceFiles.map(async (path) => {
            const response = await fetch(
                `/api/github?username=${encodeURIComponent(username)}&resource=file&repo=${encodeURIComponent(repo.name)}&path=${encodeURIComponent(path)}`,
                {
                    headers: {
                        "x-git-back-scan-token": scanToken,
                    },
                }
            );

            if (!response.ok) {
                return { path, content: null };
            }

            const content: string | null = await response.json();

            return {
                path,
                content: content?.slice(0, MAX_FILE_CONTENT_LENGTH) ?? null,
            };
        })
    );

    let totalLength = 0;

    const limitedSourceFiles = sourceFileContents.map((file) => {
        if (!file.content) return file;

        const remaining = MAX_REPOSITORY_CONTENT_LENGTH - totalLength;

        if (remaining <= 0) {
            return { ...file, content: null };
        }

        const content = file.content.slice(0, remaining);
        totalLength += content.length;

        return { ...file, content };
    });

    const validSourceFiles = limitedSourceFiles.filter(
        (file): file is SourceFile & { content: string } =>
            file.content !== null && !containsSensitiveData(file.content)
    );

    const packageJsonPaths = filePaths.filter((path) =>
        path.endsWith("package.json")
    );

    let dependencies: string[] = [];
    let devDependencies: string[] = [];

    if (packageJsonPaths.includes("package.json")) {
        const fileResponse = await fetch(
            `/api/github?username=${encodeURIComponent(username)}&resource=file&repo=${encodeURIComponent(repo.name)}&path=package.json`,
            {
                headers: {
                    "x-git-back-scan-token": scanToken,
                },
            }
        );

        if (!fileResponse.ok) {
            const errorData = await fileResponse.json();
            throw new Error(errorData.error || "Failed to fetch repository file.");
        }

        const packageContent: string | null = await fileResponse.json();

        if (packageContent) {
            const packageJson = JSON.parse(packageContent);

            dependencies = Object.keys(packageJson.dependencies || {});
            devDependencies = Object.keys(packageJson.devDependencies || {});
        }
    }

    return {
        repoId: repo.id,
        name: repo.name,
        htmlUrl: repo.htmlUrl,
        description: repo.description,
        createdAt: repo.createdAt,
        languages: Object.keys(languages),
        dependencies,
        devDependencies,
        frameworks: detectFrameworks(dependencies, devDependencies),
        tools: detectTools(dependencies, devDependencies),
        concepts: [],
        sourceFiles: validSourceFiles,
        defaultBranch: repo.defaultBranch,
    };
}