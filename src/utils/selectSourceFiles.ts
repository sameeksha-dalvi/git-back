import {
    EXCLUDED_DIRECTORIES,
    MAX_SOURCE_FILES,
    PRIORITY_DIRECTORIES,
    SOURCE_FILE_EXTENSIONS,
} from "@/constants";

function getProjectKey(path: string): string {
    return path.split("/")[0];
}

export default function selectSourceFiles(filePaths: string[]): string[] {
    const eligibleFiles = filePaths
        .filter((path) => {
            const filename = path.split("/").pop() ?? "";

            const isSupportedFile = SOURCE_FILE_EXTENSIONS.some((extension) =>
                filename.endsWith(extension)
            );

            const isConfigFile = filename.includes(".config.");
            const isConstantsFile = /^constants\.(js|jsx|ts|tsx)$/.test(filename);
            const isEnvironmentFile =
                filename.startsWith(".env") || filename.endsWith(".env");

            const isExcludedDirectory = EXCLUDED_DIRECTORIES.some((directory) =>
                path.split("/").includes(directory)
            );

            return (
                isSupportedFile &&
                !isConfigFile &&
                !isConstantsFile &&
                !isEnvironmentFile &&
                !isExcludedDirectory
            );
        })
        .sort((a, b) => {
            const aIsPriority = PRIORITY_DIRECTORIES.some((directory) =>
                a.split("/").includes(directory)
            );

            const bIsPriority = PRIORITY_DIRECTORIES.some((directory) =>
                b.split("/").includes(directory)
            );

            return Number(bIsPriority) - Number(aIsPriority);
        });

    const projects = eligibleFiles.reduce(
        (groups, path) => {
            const projectKey = getProjectKey(path);

            if (!groups[projectKey]) {
                groups[projectKey] = [];
            }

            groups[projectKey].push(path);
            return groups;
        },
        {} as Record<string, string[]>
    );

    const selectedFiles: string[] = [];
    const projectGroups = Object.values(projects);

    let index = 0;

    while (selectedFiles.length < MAX_SOURCE_FILES) {
        let addedFile = false;

        for (const group of projectGroups) {
            if (group[index]) {
                selectedFiles.push(group[index]);
                addedFile = true;

                if (selectedFiles.length === MAX_SOURCE_FILES) {
                    break;
                }
            }
        }

        if (!addedFile) break;

        index++;
    }

    return selectedFiles;
}