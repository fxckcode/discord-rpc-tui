import { siteConfig } from '@/config/site';

const API = `https://api.github.com/repos/${siteConfig.repositorySlug}`;
const ONE_HOUR = 3600;

export interface OpenIssue {
  number: number;
  title: string;
  url: string;
  isGoodFirst: boolean;
}

export interface CommitEntry {
  sha: string;
  url: string;
  author: string;
  title: string;
  date: string;
}

interface GitHubIssue {
  number: number;
  title: string;
  html_url: string;
  labels: { name: string }[];
  pull_request?: unknown;
}

interface GitHubCommit {
  sha: string;
  html_url: string;
  author: { login: string } | null;
  commit: { message: string; author: { name: string; date: string } };
}

/** Null means GitHub could not be read, which is not the same as an empty list. */
async function read<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: ONE_HOUR }
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function getOpenIssues(limit = 6): Promise<OpenIssue[] | null> {
  const issues = await read<GitHubIssue[]>('/issues?state=open&per_page=50');
  if (!issues) return null;
  return issues
    .filter(issue => !issue.pull_request)
    .map(issue => ({
      number: issue.number,
      title: issue.title,
      url: issue.html_url,
      isGoodFirst: issue.labels.some(({ name }) => name === 'good first issue')
    }))
    .sort((a, b) => Number(b.isGoodFirst) - Number(a.isGoodFirst))
    .slice(0, limit);
}

export const COMMIT_LIMIT = 100;

/** Oldest first, so the wall reads like a history. */
export async function getCommits(): Promise<CommitEntry[] | null> {
  const commits = await read<GitHubCommit[]>(`/commits?per_page=${COMMIT_LIMIT}`);
  return (
    commits
      ?.map(({ sha, html_url, author, commit }) => ({
        sha: sha.slice(0, 7),
        url: html_url,
        author: author?.login ?? commit.author.name,
        title: commit.message.split('\n')[0],
        date: commit.author.date
      }))
      .reverse() ?? null
  );
}
