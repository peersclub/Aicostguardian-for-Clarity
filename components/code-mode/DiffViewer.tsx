'use client';

import { useState, useEffect, useCallback } from 'react';
import { GitCompare, FileCode, Plus, Minus, RefreshCw } from 'lucide-react';

interface FileDiff {
  sha: string;
  filename: string;
  status: 'added' | 'removed' | 'modified' | 'renamed';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
}

interface CommitInfo {
  sha: string;
  message: string;
  author: {
    name: string;
    email: string;
    date: string;
  };
}

interface DiffViewerProps {
  owner: string;
  repo: string;
  base: string;
  head: string;
}

export default function DiffViewer({ owner, repo, base, head }: DiffViewerProps) {
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const loadComparison = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/code-mode/repositories/${owner}/${repo}/compare?base=${base}&head=${head}`
      );

      if (!response.ok) {
        throw new Error('Failed to load comparison');
      }

      const data = await response.json();
      setComparison(data.comparison);

      // Auto-select first file
      if (data.comparison?.files && data.comparison.files.length > 0) {
        setSelectedFile(data.comparison.files[0].filename);
      }
    } catch (err) {
      console.error('Failed to load comparison:', err);
      setError(err instanceof Error ? err.message : 'Failed to load comparison');
    } finally {
      setLoading(false);
    }
  }, [owner, repo, base, head]);

  useEffect(() => {
    loadComparison();
  }, [loadComparison]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'added':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'removed':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'modified':
        return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'renamed':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      default:
        return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const parsePatch = (patch: string) => {
    const lines = patch.split('\n');
    const parsedLines: Array<{
      type: 'context' | 'addition' | 'deletion' | 'header';
      content: string;
      lineNumber?: { old: number | null; new: number | null };
    }> = [];

    let oldLine = 0;
    let newLine = 0;

    for (const line of lines) {
      if (line.startsWith('@@')) {
        // Diff header
        const match = line.match(/@@ -(\d+),?\d* \+(\d+),?\d* @@/);
        if (match) {
          oldLine = parseInt(match[1]);
          newLine = parseInt(match[2]);
        }
        parsedLines.push({ type: 'header', content: line });
      } else if (line.startsWith('+')) {
        parsedLines.push({
          type: 'addition',
          content: line.substring(1),
          lineNumber: { old: null, new: newLine++ },
        });
      } else if (line.startsWith('-')) {
        parsedLines.push({
          type: 'deletion',
          content: line.substring(1),
          lineNumber: { old: oldLine++, new: null },
        });
      } else {
        parsedLines.push({
          type: 'context',
          content: line.substring(1),
          lineNumber: { old: oldLine++, new: newLine++ },
        });
      }
    }

    return parsedLines;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 bg-gray-900/50 rounded-lg border border-gray-700">
        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
        <span className="ml-3 text-white">Loading comparison...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-900/50 rounded-lg border border-gray-700 text-center">
        <p className="text-red-400 mb-3">{error}</p>
        <button
          onClick={loadComparison}
          className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const selectedFileDiff = comparison?.files?.find((f: FileDiff) => f.filename === selectedFile);

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-lg border border-gray-700 p-4">
        <div className="flex items-center gap-2 mb-3">
          <GitCompare className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg font-semibold text-white">Comparing Changes</h3>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-3">
          <div className="bg-gray-800/50 rounded-lg p-3">
            <p className="text-sm text-gray-400">Commits</p>
            <p className="text-2xl font-bold text-indigo-400">{comparison?.totalCommits || 0}</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-3">
            <p className="text-sm text-gray-400">Files Changed</p>
            <p className="text-2xl font-bold text-indigo-400">{comparison?.files?.length || 0}</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-3">
            <p className="text-sm text-gray-400">Lines Changed</p>
            <p className="text-2xl font-bold text-indigo-400">
              <span className="text-green-400">+{comparison?.stats?.additions || 0}</span> /{' '}
              <span className="text-red-400">-{comparison?.stats?.deletions || 0}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-400">From:</span>
          <code className="px-2 py-1 bg-gray-800/50 text-indigo-300 rounded border border-gray-600">
            {base}
          </code>
          <span className="text-gray-400">to:</span>
          <code className="px-2 py-1 bg-gray-800/50 text-indigo-300 rounded border border-gray-600">
            {head}
          </code>
        </div>
      </div>

      {/* Files Changed */}
      <div className="grid grid-cols-3 gap-4">
        {/* File List */}
        <div className="bg-gray-900/50 backdrop-blur-xl rounded-lg border border-gray-700 p-4">
          <h4 className="text-sm font-semibold text-white mb-3">Files Changed</h4>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {comparison?.files?.map((file: FileDiff) => (
              <button
                key={file.filename}
                onClick={() => setSelectedFile(file.filename)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedFile === file.filename
                    ? 'bg-indigo-500/20 border-indigo-500'
                    : 'bg-gray-800/50 border-gray-600 hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FileCode className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-sm text-white truncate">{file.filename}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className={`px-2 py-1 rounded border ${getStatusColor(file.status)}`}>
                    {file.status}
                  </span>
                  <span className="text-green-400">+{file.additions}</span>
                  <span className="text-red-400">-{file.deletions}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Diff View */}
        <div className="col-span-2 bg-gray-900/50 backdrop-blur-xl rounded-lg border border-gray-700">
          {selectedFileDiff ? (
            <div>
              <div className="p-4 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-5 h-5 text-indigo-400" />
                    <h4 className="text-white font-medium">{selectedFileDiff.filename}</h4>
                  </div>
                  <span className={`px-3 py-1 rounded border text-sm ${getStatusColor(selectedFileDiff.status)}`}>
                    {selectedFileDiff.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="flex items-center text-green-400">
                    <Plus className="w-4 h-4 mr-1" />
                    {selectedFileDiff.additions} additions
                  </span>
                  <span className="flex items-center text-red-400">
                    <Minus className="w-4 h-4 mr-1" />
                    {selectedFileDiff.deletions} deletions
                  </span>
                </div>
              </div>

              <div className="p-4 max-h-[500px] overflow-auto">
                {selectedFileDiff.patch ? (
                  <div className="font-mono text-sm">
                    {parsePatch(selectedFileDiff.patch).map((line, idx) => (
                      <div
                        key={idx}
                        className={`flex ${
                          line.type === 'addition'
                            ? 'bg-green-500/10'
                            : line.type === 'deletion'
                            ? 'bg-red-500/10'
                            : line.type === 'header'
                            ? 'bg-blue-500/10 text-blue-300'
                            : ''
                        }`}
                      >
                        <div className="flex-shrink-0 w-20 px-2 text-gray-500 select-none border-r border-gray-700">
                          {line.lineNumber && (
                            <>
                              <span className="inline-block w-8 text-right">
                                {line.lineNumber.old || ''}
                              </span>
                              <span className="inline-block w-8 text-right ml-1">
                                {line.lineNumber.new || ''}
                              </span>
                            </>
                          )}
                        </div>
                        <div
                          className={`flex-1 px-3 py-1 ${
                            line.type === 'addition'
                              ? 'text-green-300'
                              : line.type === 'deletion'
                              ? 'text-red-300'
                              : 'text-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block w-4 ${
                              line.type === 'addition'
                                ? 'text-green-400'
                                : line.type === 'deletion'
                                ? 'text-red-400'
                                : ''
                            }`}
                          >
                            {line.type === 'addition' ? '+' : line.type === 'deletion' ? '-' : ' '}
                          </span>
                          {line.content}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-8">
                    {selectedFileDiff.status === 'renamed'
                      ? 'File was renamed with no content changes'
                      : 'No diff available for binary files'}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400">Select a file to view diff</div>
          )}
        </div>
      </div>
    </div>
  );
}
