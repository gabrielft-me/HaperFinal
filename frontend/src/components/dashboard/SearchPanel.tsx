'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Search, Sparkles, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { performSearch, SearchResult } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';

export function SearchPanel() {
  const [query, setQuery] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string>('');

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const data = await performSearch(query, companyId || undefined);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card hover={false} className="col-span-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-neutral-400" />
          <CardTitle>RAG Search</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {/* Search inputs */}
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter your search query..."
                className="
                  w-full px-4 py-2.5
                  bg-neutral-900
                  border border-neutral-800
                  rounded-lg
                  text-white
                  font-thin
                  placeholder-neutral-600
                  focus:outline-none
                  focus:border-neutral-700
                  transition-colors
                "
              />
            </div>
            <input
              type="text"
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              placeholder="Company ID (optional)"
              className="
                w-48 px-4 py-2.5
                bg-neutral-900
                border border-neutral-800
                rounded-lg
                text-white
                font-thin
                placeholder-neutral-600
                focus:outline-none
                focus:border-neutral-700
                transition-colors
              "
            />
            <Button
              onClick={handleSearch}
              loading={loading}
              disabled={!query.trim() || loading}
              icon={<Search className="w-4 h-4" />}
            >
              Search
            </Button>
          </div>

          {/* Error message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-900/10 border border-red-800 text-red-400 p-3 rounded-md text-sm font-thin"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3 mt-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-thin text-neutral-400">
                    Found {results.length} results
                  </h4>
                </div>

                {results.map((result, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="
                      bg-neutral-900/50
                      border border-neutral-800
                      rounded-lg
                      p-4
                      hover:border-neutral-700
                      transition-colors
                    "
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="info">{result.source.type}</Badge>
                        <span className="text-xs text-neutral-500 font-thin">
                          Score: {(result.score * 100).toFixed(1)}%
                        </span>
                      </div>
                      {result.source.occurred_at && (
                        <div className="flex items-center gap-1 text-xs text-neutral-500">
                          <Clock className="w-3 h-3" />
                          {formatDistanceToNow(new Date(result.source.occurred_at), { addSuffix: true })}
                        </div>
                      )}
                    </div>

                    {result.source.title && (
                      <h5 className="text-sm font-medium text-white mb-2">
                        {result.source.title}
                      </h5>
                    )}

                    <p className="text-sm text-neutral-400 font-thin leading-relaxed">
                      {result.text}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
