'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Code2,
  Github,
  AlertCircle,
  GitBranch,
  FileCode,
  GitPullRequest,
  GitCompare,
  Sparkles,
  Shield,
} from 'lucide-react';
import RepositoryBrowser from '@/components/code-mode/RepositoryBrowser';
import FileExplorer from '@/components/code-mode/FileExplorer';
import CodeEditor from '@/components/code-mode/CodeEditor';
import DiffViewer from '@/components/code-mode/DiffViewer';
import PullRequestForm from '@/components/code-mode/PullRequestForm';
import AICodeGenerator from '@/components/code-mode/AICodeGenerator';
import AICodeReview from '@/components/code-mode/AICodeReview';

type ViewMode = 'browse' | 'edit' | 'diff' | 'pr';

interface Repository {
  id: string;
  fullName: string;
  description: string | null;
  isPrivate: boolean;
  defaultBranch: string;
  stars: number;
  language: string | null;
  lastPushedAt: string;
  htmlUrl: string;
}

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  sha: string;
  size?: number;
}

export default function CodeModePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('browse');
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [showRepoSelector, setShowRepoSelector] = useState(true);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [showAIReview, setShowAIReview] = useState(false);
  const [currentCode, setCurrentCode] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      checkConnection();
    }
  }, [status]);

  const checkConnection = async () => {
    try {
      const response = await fetch('/api/code-mode/status');
      const data = await response.json();

      if (data.enabled && data.configured && data.connected && data.valid) {
        setConnected(true);
      } else {
        setConnected(false);
      }
    } catch (error) {
      console.error('Failed to check connection:', error);
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFile = async (content: string, message: string) => {
    if (!selectedRepo || !selectedFile) return;

    const [owner, repo] = selectedRepo.fullName.split('/');

    const response = await fetch(
      `/api/code-mode/repositories/${owner}/${repo}/contents`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: selectedFile.path,
          content: btoa(content),
          message,
          sha: selectedFile.sha,
          branch: selectedRepo.defaultBranch,
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to save file');
    }

    // Refresh file
    setSelectedFile(null);
    setTimeout(() => setSelectedFile(selectedFile), 100);
  };

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-8">
            <div className="flex items-center text-yellow-400 mb-4">
              <AlertCircle className="w-6 h-6 mr-2" />
              <h2 className="text-xl font-semibold">GitHub Not Connected</h2>
            </div>
            <p className="text-gray-400 mb-6">
              Please connect your GitHub account to use Code Mode.
            </p>
            <button
              onClick={() => router.push('/settings/code-mode')}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Github className="w-5 h-5" />
              Connect GitHub
            </button>
          </div>
        </div>
      </div>
    );
  }

  const [owner, repo] = selectedRepo?.fullName.split('/') || ['', ''];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Code2 className="w-8 h-8 text-indigo-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Code Mode</h1>
                <p className="text-sm text-gray-400">
                  {selectedRepo
                    ? `Working on ${selectedRepo.fullName}`
                    : 'Select a repository to get started'}
                </p>
              </div>
            </div>

            {selectedRepo && (
              <button
                onClick={() => {
                  setSelectedRepo(null);
                  setSelectedFile(null);
                  setShowRepoSelector(true);
                  setViewMode('browse');
                }}
                className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
              >
                Change Repository
              </button>
            )}
          </div>
        </div>

        {/* Repository Selector */}
        {showRepoSelector && !selectedRepo && (
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Select Repository</h2>
            <RepositoryBrowser
              onSelectRepository={(repo) => {
                setSelectedRepo(repo);
                setShowRepoSelector(false);
                setViewMode('browse');
              }}
              selectedRepoId={undefined}
            />
          </div>
        )}

        {/* Main Workspace */}
        {selectedRepo && (
          <>
            {/* View Mode Tabs */}
            <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-2">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('browse')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      viewMode === 'browse'
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                    }`}
                  >
                    <FileCode className="w-4 h-4" />
                    Browse & Edit
                  </button>
                  <button
                    onClick={() => setViewMode('diff')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      viewMode === 'diff'
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                    }`}
                  >
                    <GitCompare className="w-4 h-4" />
                    Compare Changes
                  </button>
                  <button
                    onClick={() => setViewMode('pr')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      viewMode === 'pr'
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                    }`}
                  >
                    <GitPullRequest className="w-4 h-4" />
                    Create PR
                  </button>
                </div>

                {/* AI Features */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAIGenerator(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg hover:from-violet-700 hover:to-purple-700 transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    AI Generate
                  </button>
                  {selectedFile && (
                    <button
                      onClick={() => setShowAIReview(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-colors"
                    >
                      <Shield className="w-4 h-4" />
                      AI Review
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Content Area */}
            {viewMode === 'browse' && (
              <div className="grid grid-cols-12 gap-6">
                {/* File Explorer */}
                <div className="col-span-3 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <GitBranch className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-lg font-semibold text-white">Files</h3>
                  </div>
                  <FileExplorer
                    owner={owner}
                    repo={repo}
                    branch={selectedRepo.defaultBranch}
                    onSelectFile={setSelectedFile}
                    selectedFilePath={selectedFile?.path}
                  />
                </div>

                {/* Code Editor */}
                <div className="col-span-9">
                  {selectedFile ? (
                    <CodeEditor
                      owner={owner}
                      repo={repo}
                      filePath={selectedFile.path}
                      branch={selectedRepo.defaultBranch}
                      onSave={handleSaveFile}
                    />
                  ) : (
                    <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-12 text-center">
                      <FileCode className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">Select a file to view and edit</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {viewMode === 'diff' && (
              <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-6">
                <DiffViewer
                  owner={owner}
                  repo={repo}
                  base={selectedRepo.defaultBranch}
                  head="HEAD"
                />
              </div>
            )}

            {viewMode === 'pr' && (
              <PullRequestForm
                owner={owner}
                repo={repo}
                defaultBase={selectedRepo.defaultBranch}
                onSuccess={(prNumber, prUrl) => {
                  alert(`Pull request #${prNumber} created successfully!`);
                  window.open(prUrl, '_blank');
                }}
              />
            )}
          </>
        )}

        {/* AI Modals */}
        {showAIGenerator && (
          <AICodeGenerator
            language={selectedRepo?.language || selectedFile?.name.split('.').pop() || 'javascript'}
            fileName={selectedFile?.name}
            existingCode={currentCode}
            onGenerate={(code, explanation) => {
              // TODO: Handle generated code
              // Could open in editor or create new file
              setCurrentCode(code);
              setShowAIGenerator(false);
              alert(`Code generated! ${explanation}`);
            }}
            onCancel={() => setShowAIGenerator(false)}
          />
        )}

        {showAIReview && selectedFile && (
          <AICodeReview
            code={currentCode}
            language={selectedRepo?.language || selectedFile.name.split('.').pop() || 'javascript'}
            fileName={selectedFile.name}
            onClose={() => setShowAIReview(false)}
          />
        )}
      </div>
    </div>
  );
}
