import { Octokit } from "octokit";

// Without this, a rate-limited request waits for the limit to reset.
export const octokit = new Octokit({ throttle: { enabled: false } });
