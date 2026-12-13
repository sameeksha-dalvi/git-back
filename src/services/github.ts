import type { GitHubUser, GitHubRepo } from "@/types";

import { baseURL,reposBaseURL } from "../constants";

const getGithubUser = async (username: string): Promise<GitHubUser> => {
    const response = await fetch(`${baseURL}/${username}`);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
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


export default {
    getGithubUser,
    getGithubRepos,
    getRepoLanguages,
};