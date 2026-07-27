'use client';

import { useState, useEffect } from 'react';
import { Search, GitBranch, Lock, Unlock, Star, RefreshCw, Folder, Calendar } from 'lucide-react';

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

interface RepositoryBrowserProps {
  onSelectRepository?: (repo: Repository) => void;
  selectedRepoId?: string;
}

export default function RepositoryBrowser({
  onSelectRepository,
  selectedRepoId,
}: RepositoryBrowserProps) {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'private' | 'public'>('all');

  useEffect(() => {
    loadRepositories();
  }, []);

  const loadRepositories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/code-mode/github/repositories');
      const data = await response.json();

      if (response.ok) {
        setRepositories(data.repositories || []);
      }
    } catch (error) {
      console.error('Failed to load repositories:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRepositories = repositories.filter((repo) => {
    // Filter by search query
    const matchesSearch =
      repo.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      repo.description?.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter by visibility
    const matchesFilter =
      filter === 'all' ||
      (filter === 'private' && repo.isPrivate) ||
      (filter === 'public' && !repo.isPrivate);

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
        <span className="ml-3 text-white">Loading repositories...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search repositories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-800/50 text-gray-400 border border-gray-600 hover:bg-gray-700/50'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('private')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'private'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-800/50 text-gray-400 border border-gray-600 hover:bg-gray-700/50'
            }`}
          >
            Private
          </button>
          <button
            onClick={() => setFilter('public')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'public'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-800/50 text-gray-400 border border-gray-600 hover:bg-gray-700/50'
            }`}
          >
            Public
          </button>
        </div>

        <button
          onClick={loadRepositories}
          className="flex items-center px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </button>
      </div>

      {/* Repository Count */}
      <div className="text-sm text-gray-400">
        {filteredRepositories.length} {filteredRepositories.length === 1 ? 'repository' : 'repositories'}
      </div>

      {/* Repository List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {filteredRepositories.length === 0 ? (
          <div className="text-center py-12">
            <Folder className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No repositories found</p>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-1">Try adjusting your search</p>
            )}
          </div>
        ) : (
          filteredRepositories.map((repo) => (
            <div
              key={repo.id}
              onClick={() => onSelectRepository?.(repo)}
              className={`p-4 rounded-lg border transition-all cursor-pointer ${
                selectedRepoId === repo.id
                  ? 'bg-indigo-500/20 border-indigo-500'
                  : 'bg-gray-800/50 border-gray-600 hover:bg-gray-700/50 hover:border-gray-500'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-white font-medium truncate">{repo.fullName}</h3>
                    {repo.isPrivate ? (
                      <Lock className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                    ) : (
                      <Unlock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-sm text-gray-400 line-clamp-2">{repo.description}</p>
                  )}
                </div>

                {repo.stars > 0 && (
                  <div className="flex items-center text-yellow-400 ml-3">
                    <Star className="w-4 h-4 mr-1" />
                    <span className="text-sm">{repo.stars}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-400">
                <div className="flex items-center">
                  <GitBranch className="w-3 h-3 mr-1" />
                  {repo.defaultBranch}
                </div>

                {repo.language && (
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-indigo-400 mr-1"></span>
                    {repo.language}
                  </div>
                )}

                <div className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(repo.lastPushedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
