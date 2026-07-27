/**
 * GitHub Service
 * Handles all GitHub API interactions for Code Mode
 */

import { Octokit } from '@octokit/rest';
import { prisma } from '@/lib/prisma';
import { encryptionService } from './encryption.service';

export interface GitHubOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
  description: string | null;
  htmlUrl: string;
  permissions: {
    admin: boolean;
    push: boolean;
    pull: boolean;
  };
}

export interface GitHubFile {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: 'file' | 'dir';
  content?: string;
}

export interface GitHubBranch {
  name: string;
  protected: boolean;
  commit: {
    sha: string;
    url: string;
  };
}

export interface GitHubCommitInput {
  message: string;
  branch: string;
  files: Array<{
    path: string;
    content: string;
  }>;
}

class GitHubService {
  private config: GitHubOAuthConfig;

  constructor() {
    this.config = {
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      redirectUri: process.env.GITHUB_CALLBACK_URL || '',
    };
  }

  /**
   * Generate GitHub OAuth authorization URL
   */
  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      scope: 'repo,user,read:org',
      state,
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<{
    accessToken: string;
    scope: string;
    tokenType: string;
  }> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to exchange code for token');
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error_description || data.error);
    }

    return {
      accessToken: data.access_token,
      scope: data.scope,
      tokenType: data.token_type,
    };
  }

  /**
   * Get authenticated user information
   */
  async getAuthenticatedUser(accessToken: string) {
    const octokit = new Octokit({ auth: accessToken });
    const { data } = await octokit.users.getAuthenticated();
    return data;
  }

  /**
   * Create or update GitHub connection in database
   */
  async saveConnection(
    userId: string,
    accessToken: string,
    githubUser: any,
    scopes: string
  ) {
    // Encrypt the access token
    const encryptedToken = await encryptionService.encrypt(accessToken);

    // Check if connection already exists
    const existing = await prisma.gitHubConnection.findFirst({
      where: {
        userId,
        githubUserId: githubUser.id.toString(),
      },
    });

    if (existing) {
      // Update existing connection
      return prisma.gitHubConnection.update({
        where: { id: existing.id },
        data: {
          accessToken: encryptedToken,
          scopes: scopes.split(','),
          isActive: true,
          lastSyncAt: new Date(),
          updatedAt: new Date(),
        },
      });
    }

    // Create new connection
    return prisma.gitHubConnection.create({
      data: {
        userId,
        githubUserId: githubUser.id.toString(),
        githubUsername: githubUser.login,
        accessToken: encryptedToken,
        scopes: scopes.split(','),
        isActive: true,
        lastSyncAt: new Date(),
      },
    });
  }

  /**
   * Get user's GitHub connection
   */
  async getConnection(userId: string) {
    const connection = await prisma.gitHubConnection.findFirst({
      where: {
        userId,
        isActive: true,
      },
    });

    if (!connection) {
      return null;
    }

    // Decrypt access token
    const accessToken = await encryptionService.decrypt(connection.accessToken);

    return {
      ...connection,
      accessToken,
    };
  }

  /**
   * Create Octokit instance with user's access token
   */
  async getOctokit(userId: string): Promise<Octokit> {
    const connection = await this.getConnection(userId);

    if (!connection) {
      throw new Error('GitHub not connected');
    }

    return new Octokit({ auth: connection.accessToken });
  }

  /**
   * List user's repositories
   */
  async listRepositories(userId: string): Promise<GitHubRepository[]> {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 100,
    });

    return data.map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      private: repo.private,
      defaultBranch: repo.default_branch,
      description: repo.description,
      htmlUrl: repo.html_url,
      permissions: {
        admin: repo.permissions?.admin || false,
        push: repo.permissions?.push || false,
        pull: repo.permissions?.pull || false,
      },
    }));
  }

  /**
   * Get repository details
   */
  async getRepository(userId: string, owner: string, repo: string) {
    const octokit = await this.getOctokit(userId);
    const { data } = await octokit.repos.get({ owner, repo });
    return data;
  }

  /**
   * List repository branches
   */
  async listBranches(
    userId: string,
    owner: string,
    repo: string
  ): Promise<GitHubBranch[]> {
    const octokit = await this.getOctokit(userId);
    const { data } = await octokit.repos.listBranches({ owner, repo });

    return data.map((branch) => ({
      name: branch.name,
      protected: branch.protected,
      commit: {
        sha: branch.commit.sha,
        url: branch.commit.url,
      },
    }));
  }

  /**
   * Get file or directory contents
   */
  async getContents(
    userId: string,
    owner: string,
    repo: string,
    path: string = '',
    ref?: string
  ): Promise<GitHubFile[]> {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path,
      ref,
    });

    if (!Array.isArray(data)) {
      // Single file
      return [
        {
          name: data.name,
          path: data.path,
          sha: data.sha,
          size: data.size,
          type: data.type as 'file' | 'dir',
          content: (data.type === 'file' && 'content' in data && data.content) ? Buffer.from(data.content, 'base64').toString('utf-8') : undefined,
        },
      ];
    }

    // Directory
    return data.map((item) => ({
      name: item.name,
      path: item.path,
      sha: item.sha,
      size: item.size,
      type: item.type as 'file' | 'dir',
    }));
  }

  /**
   * Get file content
   */
  async getFileContent(
    userId: string,
    owner: string,
    repo: string,
    path: string,
    ref?: string
  ): Promise<{ content: string; sha: string }> {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path,
      ref,
    });

    if (Array.isArray(data)) {
      throw new Error('Path is a directory, not a file');
    }

    if (data.type !== 'file') {
      throw new Error('Path is not a file');
    }

    return {
      content: Buffer.from(data.content, 'base64').toString('utf-8'),
      sha: data.sha,
    };
  }

  /**
   * Create or update a file
   */
  async updateFile(
    userId: string,
    owner: string,
    repo: string,
    path: string,
    content: string,
    message: string,
    branch: string,
    sha?: string
  ) {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: Buffer.from(content).toString('base64'),
      branch,
      sha,
    });

    return data;
  }

  /**
   * Create a commit with multiple files
   */
  async createCommit(
    userId: string,
    owner: string,
    repo: string,
    commitInput: GitHubCommitInput
  ) {
    const octokit = await this.getOctokit(userId);

    // Get the current commit SHA
    const { data: refData } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${commitInput.branch}`,
    });

    const currentCommitSha = refData.object.sha;

    // Get the tree SHA for the current commit
    const { data: commitData } = await octokit.git.getCommit({
      owner,
      repo,
      commit_sha: currentCommitSha,
    });

    const currentTreeSha = commitData.tree.sha;

    // Create blobs for each file
    const blobs = await Promise.all(
      commitInput.files.map(async (file) => {
        const { data: blob } = await octokit.git.createBlob({
          owner,
          repo,
          content: Buffer.from(file.content).toString('base64'),
          encoding: 'base64',
        });

        return {
          path: file.path,
          mode: '100644' as const,
          type: 'blob' as const,
          sha: blob.sha,
        };
      })
    );

    // Create new tree
    const { data: newTree } = await octokit.git.createTree({
      owner,
      repo,
      base_tree: currentTreeSha,
      tree: blobs,
    });

    // Create new commit
    const { data: newCommit } = await octokit.git.createCommit({
      owner,
      repo,
      message: commitInput.message,
      tree: newTree.sha,
      parents: [currentCommitSha],
    });

    // Update the reference
    await octokit.git.updateRef({
      owner,
      repo,
      ref: `heads/${commitInput.branch}`,
      sha: newCommit.sha,
    });

    return newCommit;
  }

  /**
   * Create a pull request
   */
  async createPullRequest(
    userId: string,
    owner: string,
    repo: string,
    title: string,
    body: string,
    head: string,
    base: string
  ) {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.pulls.create({
      owner,
      repo,
      title,
      body,
      head,
      base,
    });

    return data;
  }

  /**
   * Get commit diff
   */
  async getCommitDiff(
    userId: string,
    owner: string,
    repo: string,
    sha: string
  ) {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.repos.getCommit({
      owner,
      repo,
      ref: sha,
    });

    return data;
  }

  /**
   * Search code in repository
   */
  async searchCode(
    userId: string,
    query: string,
    owner: string,
    repo: string
  ) {
    const octokit = await this.getOctokit(userId);

    const { data } = await octokit.search.code({
      q: `${query} repo:${owner}/${repo}`,
    });

    return data.items;
  }

  /**
   * Disconnect GitHub account
   */
  async disconnect(userId: string) {
    return prisma.gitHubConnection.updateMany({
      where: { userId },
      data: { isActive: false },
    });
  }

  /**
   * Sync repository to database
   */
  async syncRepository(
    userId: string,
    connectionId: string,
    owner: string,
    repoName: string
  ) {
    const octokit = await this.getOctokit(userId);

    // Get repository details
    const { data: repo } = await octokit.repos.get({
      owner,
      repo: repoName,
    });

    // Check if repository already exists in database
    const existing = await prisma.gitHubRepository.findFirst({
      where: {
        connectionId,
        repoId: repo.id.toString(),
      },
    });

    const repoData = {
      repoId: repo.id.toString(),
      fullName: repo.full_name,
      defaultBranch: repo.default_branch,
      isPrivate: repo.private,
      permissions: {
        admin: repo.permissions?.admin || false,
        push: repo.permissions?.push || false,
        pull: repo.permissions?.pull || false,
      },
      lastSyncAt: new Date(),
    };

    if (existing) {
      return prisma.gitHubRepository.update({
        where: { id: existing.id },
        data: repoData,
      });
    }

    return prisma.gitHubRepository.create({
      data: {
        connectionId,
        ...repoData,
      },
    });
  }
}

export const githubService = new GitHubService();
