# Code Mode - API Reference

**Version:** 1.0.0
**Date:** November 5, 2025
**Status:** Backend Complete

---

## =Ë Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [GitHub OAuth](#github-oauth)
4. [Repository Operations](#repository-operations)
5. [File Operations](#file-operations)
6. [Branch Management](#branch-management)
7. [Commit Operations](#commit-operations)
8. [Error Handling](#error-handling)
9. [Rate Limiting](#rate-limiting)

---

## <¯ Overview

The Code Mode API provides comprehensive GitHub integration for AIOptimise, enabling developers to:
- Connect GitHub accounts securely
- Browse and manage repositories
- Read and write code files
- Create commits and pull requests
- Access AI-powered code features

**Base URL**: `/api/code-mode`

---

## = Authentication

All Code Mode endpoints require authentication via NextAuth session.

### Session Requirements
- User must be authenticated (NextAuth session)
- GitHub must be connected for repository operations

### Error Responses
```json
{
  "error": "Unauthorized",
  "status": 401
}
```

---

## = GitHub OAuth

### Connect GitHub Account

**Endpoint**: `GET /api/code-mode/github/connect`

**Description**: Initiates GitHub OAuth flow

**Response**:
```json
{
  "authUrl": "https://github.com/login/oauth/authorize?...",
  "state": "random-csrf-token"
}
```

**Usage**:
```javascript
// Client-side
const response = await fetch('/api/code-mode/github/connect');
const { authUrl } = await response.json();
window.location.href = authUrl; // Redirect to GitHub
```

**Error Cases**:
- 401: User not authenticated
- 500: GitHub OAuth not configured

---

### OAuth Callback

**Endpoint**: `GET /api/code-mode/github/callback?code=...&state=...`

**Description**: Handles GitHub OAuth callback (auto-called by GitHub)

**Query Parameters**:
- `code` (required): Authorization code from GitHub
- `state` (required): CSRF protection token

**Behavior**:
- Exchanges code for access token
- Saves encrypted token to database
- Redirects to `/aioptimise?github=connected`

**Error Redirects**:
- Missing code: `/aioptimise?error=missing_code`
- OAuth error: `/aioptimise?error=github_oauth_{error}`
- Connection failed: `/aioptimise?error=github_connection_failed`

---

## =æ Repository Operations

### List Repositories

**Endpoint**: `GET /api/code-mode/github/repositories`

**Description**: List all repositories the user has access to

**Response**:
```json
{
  "repositories": [
    {
      "id": 12345,
      "name": "my-app",
      "fullName": "username/my-app",
      "private": false,
      "defaultBranch": "main",
      "description": "My awesome app",
      "htmlUrl": "https://github.com/username/my-app",
      "permissions": {
        "admin": true,
        "push": true,
        "pull": true
      }
    }
  ],
  "total": 1
}
```

**Usage**:
```javascript
const response = await fetch('/api/code-mode/github/repositories');
const { repositories } = await response.json();
```

**Error Cases**:
- 401: User not authenticated or GitHub not connected
- 500: Failed to fetch repositories

---

## =Ä File Operations

### Get File/Directory Contents

**Endpoint**: `GET /api/code-mode/repositories/[owner]/[repo]/contents`

**Description**: Get contents of a file or directory

**Query Parameters**:
- `path` (optional): Path to file/directory (default: root)
- `ref` (optional): Branch/tag/commit SHA (default: default branch)

**Response (Directory)**:
```json
{
  "contents": [
    {
      "name": "src",
      "path": "src",
      "sha": "abc123...",
      "size": 0,
      "type": "dir"
    },
    {
      "name": "package.json",
      "path": "package.json",
      "sha": "def456...",
      "size": 1234,
      "type": "file"
    }
  ]
}
```

**Response (File)**:
```json
{
  "contents": [
    {
      "name": "app.tsx",
      "path": "src/app.tsx",
      "sha": "abc123...",
      "size": 5678,
      "type": "file",
      "content": "import React from 'react';\n..."
    }
  ]
}
```

**Usage**:
```javascript
// List root directory
const response = await fetch('/api/code-mode/repositories/owner/repo/contents');

// Get specific file
const response = await fetch(
  '/api/code-mode/repositories/owner/repo/contents?path=src/app.tsx'
);

// Get on specific branch
const response = await fetch(
  '/api/code-mode/repositories/owner/repo/contents?path=src&ref=develop'
);
```

**Error Cases**:
- 404: File/directory not found
- 500: Failed to get contents

---

### Create/Update File

**Endpoint**: `POST /api/code-mode/repositories/[owner]/[repo]/contents`

**Description**: Create a new file or update an existing one

**Request Body**:
```json
{
  "path": "src/new-file.ts",
  "content": "export const hello = 'world';",
  "message": "Add new file",
  "branch": "main",
  "sha": "abc123..." // Required for updates, omit for new files
}
```

**Response**:
```json
{
  "result": {
    "content": {
      "name": "new-file.ts",
      "path": "src/new-file.ts",
      "sha": "xyz789...",
      "size": 30
    },
    "commit": {
      "sha": "commit123...",
      "message": "Add new file"
    }
  }
}
```

**Usage**:
```javascript
// Create new file
await fetch('/api/code-mode/repositories/owner/repo/contents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    path: 'src/new-file.ts',
    content: 'export const hello = "world";',
    message: 'Add new file',
    branch: 'main'
  })
});

// Update existing file
await fetch('/api/code-mode/repositories/owner/repo/contents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    path: 'src/existing.ts',
    content: 'updated content',
    message: 'Update file',
    branch: 'main',
    sha: 'current-file-sha' // Required!
  })
});
```

**Error Cases**:
- 400: Missing required fields
- 409: File modified (SHA mismatch) - need latest SHA
- 500: Failed to update file

---

## <? Branch Management

### List Branches

**Endpoint**: `GET /api/code-mode/repositories/[owner]/[repo]/branches`

**Description**: List all branches in a repository

**Response**:
```json
{
  "branches": [
    {
      "name": "main",
      "protected": true,
      "commit": {
        "sha": "abc123...",
        "url": "https://api.github.com/repos/..."
      }
    },
    {
      "name": "develop",
      "protected": false,
      "commit": {
        "sha": "def456...",
        "url": "https://api.github.com/repos/..."
      }
    }
  ],
  "total": 2
}
```

**Usage**:
```javascript
const response = await fetch(
  '/api/code-mode/repositories/owner/repo/branches'
);
const { branches } = await response.json();
```

**Error Cases**:
- 404: Repository not found
- 500: Failed to list branches

---

## =¾ Commit Operations

### Create Multi-File Commit

**Endpoint**: `POST /api/code-mode/repositories/[owner]/[repo]/commits`

**Description**: Create a commit with multiple file changes

**Request Body**:
```json
{
  "message": "Implement new feature",
  "branch": "main",
  "files": [
    {
      "path": "src/feature.ts",
      "content": "export const feature = () => {...};"
    },
    {
      "path": "src/feature.test.ts",
      "content": "import { feature } from './feature';..."
    }
  ],
  "aiGenerated": true,  // Optional
  "aiProvider": "claude-3-opus"  // Optional
}
```

**Response**:
```json
{
  "commit": {
    "sha": "commit123...",
    "message": "Implement new feature",
    "tree": {
      "sha": "tree123..."
    },
    "parents": [
      {
        "sha": "parent123..."
      }
    ]
  }
}
```

**Usage**:
```javascript
await fetch('/api/code-mode/repositories/owner/repo/commits', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: 'Add feature with tests',
    branch: 'develop',
    files: [
      {
        path: 'src/feature.ts',
        content: 'export const feature = () => "hello";'
      },
      {
        path: 'tests/feature.test.ts',
        content: 'test("feature works", () => {...});'
      }
    ]
  })
});
```

**Limits**:
- Maximum files per commit: 50 (configurable via `MAX_FILES_PER_COMMIT`)

**Error Cases**:
- 400: Missing required fields or too many files
- 404: Branch not found
- 500: Failed to create commit

---

##   Error Handling

### Standard Error Response

```json
{
  "error": "Error message",
  "status": 400|401|404|409|500
}
```

### Common Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| 400 | Bad Request | Check request parameters |
| 401 | Unauthorized | User needs to login or connect GitHub |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | File modified, need latest SHA |
| 500 | Server Error | Check server logs |

### GitHub-Specific Errors

| Error Message | Cause | Solution |
|---------------|-------|----------|
| `GitHub not connected` | User hasn't connected GitHub | Call `/connect` endpoint |
| `Bad credentials` | Token expired/invalid | Reconnect GitHub account |
| `Not Found` | Repo/file doesn't exist | Verify resource path |
| `sha mismatch` | File was modified | Fetch latest SHA |

---

## =¦ Rate Limiting

### GitHub API Limits
- **Authenticated**: 5,000 requests/hour
- **Per-user**: Shared across all GitHub operations

### Handling Rate Limits

GitHub returns rate limit info in response headers:
```
X-RateLimit-Limit: 5000
X-RateLimit-Remaining: 4999
X-RateLimit-Reset: 1699564800
```

**Error Response** (429):
```json
{
  "error": "API rate limit exceeded",
  "resetAt": "2025-11-05T12:00:00Z"
}
```

---

## =Ê Database Schema

### GitHubConnection
Stores encrypted GitHub OAuth tokens
```prisma
model GitHubConnection {
  id              String   @id
  userId          String
  githubUserId    String
  githubUsername  String
  accessToken     String   // Encrypted
  refreshToken    String?  // Encrypted
  scopes          String[]
  isActive        Boolean
  lastSyncAt      DateTime?
}
```

### GitHubRepository
Synced repository metadata
```prisma
model GitHubRepository {
  id              String   @id
  connectionId    String
  repoId          String
  fullName        String
  defaultBranch   String
  isPrivate       Boolean
  permissions     Json
}
```

### CodeCommit
Tracks commits made through Code Mode
```prisma
model CodeCommit {
  id              String   @id
  repositoryId    String
  sha             String
  message         String
  authorId        String
  branchName      String
  filesChanged    Int
  aiGenerated     Boolean
  aiProvider      String?
  createdAt       DateTime
}
```

---

## >ê Testing

### Test GitHub Connection

```javascript
// 1. Check if connected
const response = await fetch('/api/code-mode/github/repositories');

if (response.status === 400) {
  // Not connected, initiate OAuth
  const { authUrl } = await fetch('/api/code-mode/github/connect').then(r => r.json());
  window.location.href = authUrl;
} else {
  // Connected, list repos
  const { repositories } = await response.json();
  console.log('Repositories:', repositories);
}
```

### Test File Operations

```javascript
// 1. List files in repository
const files = await fetch(
  '/api/code-mode/repositories/owner/repo/contents?path=src'
).then(r => r.json());

// 2. Read a file
const file = await fetch(
  '/api/code-mode/repositories/owner/repo/contents?path=src/app.tsx'
).then(r => r.json());

// 3. Update the file
await fetch('/api/code-mode/repositories/owner/repo/contents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    path: 'src/app.tsx',
    content: file.contents[0].content + '\n// Updated',
    message: 'Update app.tsx',
    branch: 'main',
    sha: file.contents[0].sha
  })
});
```

---

## =€ Next Steps

### Phase 2: Git Operations (In Progress)
- Pull request creation API
- Code search API
- Diff viewer API

### Phase 3: AI Features (Planned)
- AI code generation API
- Automated code review API
- AI refactoring suggestions API

### Phase 4: UI Components (Pending)
- Code Mode toggle
- Repository selector
- File browser
- Code editor integration

---

## =Ú Related Documentation

- [AIOptimise Code Mode Plan](./AIOPTIMISE_CODE_MODE_PLAN.md) - Complete implementation plan
- [Production Ready Guide](./PRODUCTION_READY.md) - Deployment guide
- [Vercel Deployment](./VERCEL_DEPLOYMENT_GUIDE.md) - Vercel-specific deployment

---

## > Support

For issues or questions:
1. Check error messages in console
2. Verify GitHub connection status
3. Check API rate limits
4. Review server logs

---

**Version:** 1.0.0
**Last Updated:** November 5, 2025
**Status:** Backend Complete 
