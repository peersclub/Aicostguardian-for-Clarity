'use client';

import { useState } from 'react';
import { GitPullRequest, X, AlertCircle, CheckCircle } from 'lucide-react';

interface PullRequestFormProps {
  owner: string;
  repo: string;
  defaultBase?: string;
  defaultHead?: string;
  onSuccess?: (prNumber: number, prUrl: string) => void;
  onCancel?: () => void;
}

export default function PullRequestForm({
  owner,
  repo,
  defaultBase = 'main',
  defaultHead = '',
  onSuccess,
  onCancel,
}: PullRequestFormProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [head, setHead] = useState(defaultHead);
  const [base, setBase] = useState(defaultBase);
  const [draft, setDraft] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!head.trim()) {
      setError('Head branch is required');
      return;
    }

    if (!base.trim()) {
      setError('Base branch is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/code-mode/repositories/${owner}/${repo}/pulls`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            body,
            head,
            base,
            draft,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create pull request');
      }

      setSuccess(true);
      onSuccess?.(data.pullRequest.number, data.pullRequest.htmlUrl);
    } catch (err) {
      console.error('Failed to create PR:', err);
      setError(err instanceof Error ? err.message : 'Failed to create pull request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl p-6">
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Pull Request Created!</h3>
          <p className="text-gray-400">Your pull request has been created successfully.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <GitPullRequest className="w-6 h-6 text-indigo-400" />
          <h2 className="text-xl font-semibold text-white">Create Pull Request</h2>
        </div>
        {onCancel && (
          <button
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Branches */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Base Branch <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={base}
              onChange={(e) => setBase(e.target.value)}
              placeholder="main"
              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Branch to merge into</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Head Branch <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={head}
              onChange={(e) => setHead(e.target.value)}
              placeholder="feature/my-changes"
              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Branch with your changes</p>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add amazing new feature"
            className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe your changes..."
            rows={6}
            className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none resize-none"
          />
          <p className="text-xs text-gray-500 mt-1">Supports Markdown formatting</p>
        </div>

        {/* Draft Option */}
        <div className="flex items-center gap-3 p-4 bg-gray-800/50 rounded-lg border border-gray-600">
          <input
            type="checkbox"
            id="draft"
            checked={draft}
            onChange={(e) => setDraft(e.target.checked)}
            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-indigo-600 focus:ring-indigo-500/20 focus:ring-offset-0"
          />
          <label htmlFor="draft" className="flex-1 cursor-pointer">
            <p className="text-sm font-medium text-white">Create as draft</p>
            <p className="text-xs text-gray-400">Draft PRs cannot be merged until marked as ready</p>
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <GitPullRequest className="w-4 h-4" />
            {loading ? 'Creating...' : draft ? 'Create Draft PR' : 'Create Pull Request'}
          </button>
        </div>
      </form>
    </div>
  );
}
