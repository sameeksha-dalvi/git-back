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