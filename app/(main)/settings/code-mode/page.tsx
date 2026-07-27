'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Github, RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface CodeModeStatus {
  enabled: boolean;
  configured: boolean;
  connected: boolean;
  valid?: boolean;
  message?: string;
  user?: {
    login: string;
    name: string;
    avatar: string;
    email: string;
  };
  stats?: {
    repositories: number;
    commits: number;
    lastSync: string | null;
  };
  scopes?: string[];
}

export default function CodeModePage() {
  const { data: session } = useSession();
  const [status, setStatus] = useState<CodeModeStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/code-mode/status');
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error('Failed to check status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setConnecting(true);
      const response = await fetch('/api/code-mode/github/connect');
      const data = await response.json();

      if (data.authUrl) {
        // Open OAuth flow in popup
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;

        const popup = window.open(
          data.authUrl,
          'GitHub Authorization',
          `width=${width},height=${height},left=${left},top=${top}`
        );

        // Poll for completion
        const pollInterval = setInterval(() => {
          if (popup?.closed) {
            clearInterval(pollInterval);
            setConnecting(false);
            checkStatus();
          }
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to connect:', error);
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your GitHub account?')) {
      return;
    }

    try {
      await fetch('/api/code-mode/github/disconnect', { method: 'POST' });
      checkStatus();
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-8">
            <div className="flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
              <span className="ml-3 text-gray-900 dark:text-white">Checking Code Mode status...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!status?.enabled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-8">
            <div className="flex items-center text-yellow-400 mb-4">
              <AlertCircle className="w-6 h-6 mr-2" />
              <h2 className="text-xl font-semibold">Code Mode Disabled</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              {status?.message || 'Code Mode is not enabled. Please contact your administrator.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-6">
          <h1 className="text-3xl font-bold text-white mb-2">Code Mode</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Connect your GitHub account to enable AI-powered coding features
          </p>
        </div>

        {/* GitHub Connection Status */}
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Github className="w-8 h-8 text-white mr-3" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">GitHub Connection</h2>
                <p className="text-sm text-gray-400">
                  {status.connected
                    ? 'Your GitHub account is connected'
                    : 'Connect your GitHub account to get started'}
                </p>
              </div>
            </div>

            {status.connected && status.valid ? (
              <div className="flex items-center text-green-400">
                <CheckCircle className="w-5 h-5 mr-2" />
                <span>Connected</span>
              </div>
            ) : status.connected && !status.valid ? (
              <div className="flex items-center text-red-400">
                <XCircle className="w-5 h-5 mr-2" />
                <span>Invalid Token</span>
              </div>
            ) : (
              <div className="flex items-center text-gray-400">
                <XCircle className="w-5 h-5 mr-2" />
                <span>Not Connected</span>
              </div>
            )}
          </div>

          {!status.configured ? (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
              <p className="text-yellow-400 text-sm">
                GitHub OAuth is not configured. Please set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET environment variables.
              </p>
            </div>
          ) : status.connected && status.valid && status.user ? (
            <div className="space-y-4">
              {/* User Info */}
              <div className="flex items-center space-x-4 p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <img
                  src={status.user.avatar}
                  alt={status.user.login}
                  className="w-16 h-16 rounded-full border-2 border-indigo-500"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{status.user.name || status.user.login}</h3>
                  <p className="text-sm text-gray-400">@{status.user.login}</p>
                  {status.user.email && (
                    <p className="text-sm text-gray-500">{status.user.email}</p>
                  )}
                </div>
              </div>

              {/* Stats */}
              {status.stats && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600">
                    <p className="text-sm text-gray-400">Repositories</p>
                    <p className="text-2xl font-bold text-indigo-400">{status.stats.repositories}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600">
                    <p className="text-sm text-gray-400">Commits</p>
                    <p className="text-2xl font-bold text-indigo-400">{status.stats.commits}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600">
                    <p className="text-sm text-gray-400">Last Sync</p>
                    <p className="text-sm font-medium text-indigo-400">
                      {status.stats.lastSync
                        ? new Date(status.stats.lastSync).toLocaleDateString()
                        : 'Never'}
                    </p>
                  </div>
                </div>
              )}

              {/* Scopes */}
              {status.scopes && status.scopes.length > 0 && (
                <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600">
                  <p className="text-sm text-gray-400 mb-2">Granted Permissions</p>
                  <div className="flex flex-wrap gap-2">
                    {status.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="px-2 py-1 bg-indigo-500/20 text-indigo-300 text-xs rounded border border-indigo-500/30"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-3">
                <button
                  onClick={checkStatus}
                  className="flex items-center px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Status
                </button>
                <button
                  onClick={handleDisconnect}
                  className="flex items-center px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Disconnect
                </button>
              </div>
            </div>
          ) : status.connected && !status.valid ? (
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-400">
                  {status.message || 'Your GitHub token is invalid or expired. Please reconnect your account.'}
                </p>
              </div>
              <button
                onClick={handleConnect}
                disabled={connecting}
                className="w-full flex items-center justify-center px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Github className="w-5 h-5 mr-2" />
                {connecting ? 'Reconnecting...' : 'Reconnect GitHub'}
              </button>
            </div>
          ) : (
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="w-full flex items-center justify-center px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Github className="w-5 h-5 mr-2" />
              {connecting ? 'Connecting...' : 'Connect GitHub Account'}
            </button>
          )}
        </div>

        {/* Features */}
        {status.connected && status.valid && (
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Available Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <h3 className="font-semibold text-white mb-2">Repository Browser</h3>
                <p className="text-sm text-gray-400">
                  Browse and manage your GitHub repositories directly from AIOptimise
                </p>
              </div>
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <h3 className="font-semibold text-white mb-2">AI Code Generation</h3>
                <p className="text-sm text-gray-400">
                  Generate code with AI and commit directly to your repositories
                </p>
              </div>
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <h3 className="font-semibold text-white mb-2">Code Review</h3>
                <p className="text-sm text-gray-400">
                  Get AI-powered code reviews and suggestions for improvements
                </p>
              </div>
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <h3 className="font-semibold text-white mb-2">Pull Requests</h3>
                <p className="text-sm text-gray-400">
                  Create and manage pull requests with AI-generated descriptions
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
