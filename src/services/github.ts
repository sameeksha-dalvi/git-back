import "server-only";

import type { GitHubUser, GitHubRepo, GitHubTreeResponse } from "@/types";

import { baseURL, reposBaseURL } from "../constants";

const getGithubUser = async (username: string): Promise<GitHubUser> => {
    const response = await fetch(`${baseURL}/${username}`);

    if (!response.ok) {
        const errorData = await response.json();
        console.log("GitHub user API error:", errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data: GitHubUser = await response.json();

    return data;
}

const getGithubRepos = async (username: string): Promise<GitHubRepo[]> => {

    const response = await fetch(`${baseURL}/${username}/repos`);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GitHubRepo[] = await response.json();
    return data;
}

const getRepoLanguages = async (username: string, repo: string): Promise<Record<string, number>> => {

    const response = await fetch(`${reposBaseURL}/${username}/${repo}/languages`);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: Record<string, number> = await response.json();

    return data;
}

const getRepoTree = async (
    username: string,
    repo: string,
    branch: string
): Promise<GitHubTreeResponse> => {
    const response = await fetch(
        `${reposBaseURL}/${username}/${repo}/git/trees/${branch}?recursive=1`
    );

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GitHubTreeResponse = await response.json();

    return data;
};

const getRepoFile = async (
    username: string,
    repo: string,
    path: string
) => {
    const response = await fetch(
        `${reposBaseURL}/${username}/${repo}/contents/${path}`
    );

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        const errorData = await response.json();
        console.log("GitHub API error:", errorData);
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
};


export default {
    getGithubUser,
    getGithubRepos,
    getRepoLanguages,
    getRepoTree,
    getRepoFile,
};