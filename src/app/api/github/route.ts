import { NextResponse } from "next/server";

import github from "@/services/github";
import ApiError from "@/utils/ApiError";
import verifyScanToken from "@/lib/verifyScanToken";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    const username = searchParams.get("username");
    const resource = searchParams.get("resource");

    if (!username) {
        return NextResponse.json(
            { error: "GitHub username is required." },
            { status: 400 }
        );
    }

    try {

        const isAuthorized = await verifyScanToken(request);

        if (!isAuthorized) {
            return NextResponse.json(
                { error: "Invalid or expired scan token. Please start a new scan." },
                { status: 403 }
            );
        }

        if (resource === "repos") {
            const repos = await github.getGithubRepos(username);
            return NextResponse.json(repos);
        }

        if (resource === "languages") {
            const repo = searchParams.get("repo");

            if (!repo) {
                return NextResponse.json(
                    { error: "Repository name is required." },
                    { status: 400 }
                );
            }

            const languages = await github.getRepoLanguages(username, repo);

            return NextResponse.json(languages);
        }

        if (resource === "tree") {
            const repo = searchParams.get("repo");
            const branch = searchParams.get("branch");

            if (!repo || !branch) {
                return NextResponse.json(
                    { error: "Repository name and branch are required." },
                    { status: 400 }
                );
            }

            const tree = await github.getRepoTree(username, repo, branch);

            return NextResponse.json(tree);
        }

        if (resource === "file") {
            const repo = searchParams.get("repo");
            const path = searchParams.get("path");

            if (!repo || !path) {
                return NextResponse.json(
                    { error: "Repository name and file path are required." },
                    { status: 400 }
                );
            }

            const file = await github.getRepoFile(username, repo, path);

            return NextResponse.json(file);
        }



        const user = await github.getGithubUser(username);

        return NextResponse.json(user);
    } catch (error) {
        console.error("GitHub API error:", error);

        if (error instanceof ApiError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status }
            );
        }

        return NextResponse.json(
            { error: "Something went wrong while communicating with GitHub." },
            { status: 500 }
        );
    }
}