'use client';

import { PipelineCard } from '@/components/dashboard/PipelineCard';
import { SearchPanel } from '@/components/dashboard/SearchPanel';
import { StatusIndicator } from '@/components/dashboard/StatusIndicator';
import { StatsCard } from '@/components/dashboard/StatsCard';
import {
  runCanonizerPipeline,
  runChunkingPipeline,
  runIndexingPipeline,
} from '@/lib/api';
import {
  Database,
  Scissors,
  Sparkles,
  Activity,
  FileText,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { useQuickStats } from '@/hooks/useStats';

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuickStats();
  return (
    <div className="min-h-screen bg-black text-white p-8">
      <Toaster position="top-right" theme="dark" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-thin tracking-tight">
              Harper Worker Dashboard
            </h1>
            <p className="text-neutral-500 font-thin mt-1">
              Manage indexing, chunking, and RAG pipelines
            </p>
          </div>
        </div>

        {/* Divider line */}
        <div className="h-px bg-gradient-to-r from-transparent via-neutral-800 to-transparent mt-6" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Events"
          value={isLoading ? '...' : stats?.total_events.toLocaleString() || '0'}
          icon={FileText}
          description="Canonical events in database"
        />
        <StatsCard
          title="Total Chunks"
          value={isLoading ? '...' : stats?.total_chunks.toLocaleString() || '0'}
          icon={Scissors}
          description="Memory chunks generated"
        />
        <StatsCard
          title="Indexed Vectors"
          value={isLoading ? '...' : stats?.indexed_chunks.toLocaleString() || '0'}
          icon={Sparkles}
          description="Embeddings in Pinecone"
        />
        <StatsCard
          title="Pending Chunks"
          value={isLoading ? '...' : stats?.pending_chunks.toLocaleString() || '0'}
          icon={Zap}
          description="Chunks awaiting indexing"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Pipeline Cards */}
        <PipelineCard
          title="Canonizer Pipeline"
          description="Extract and normalize events from source tables (companies, quotes, emails, calls) into canonical memory events."
          icon={<Database className="w-5 h-5" />}
          onRun={runCanonizerPipeline}
          showCheckpoints={true}
          workerName="canonizer-v1"
        />

        <PipelineCard
          title="Chunking Pipeline"
          description="Split canonical events into optimized chunks using intelligent strategies (sections, paragraphs, overlap)."
          icon={<Scissors className="w-5 h-5" />}
          onRun={runChunkingPipeline}
        />

        <PipelineCard
          title="Indexing Pipeline"
          description="Generate embeddings using OpenAI and index chunks into Pinecone vector database for semantic search."
          icon={<Sparkles className="w-5 h-5" />}
          onRun={runIndexingPipeline}
        />
      </div>

      {/* Search Panel */}
      <div className="mb-8">
        <SearchPanel />
      </div>

      {/* Status Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StatusIndicator />

        {/* Additional info cards can go here */}
        <div className="lg:col-span-2">
          <div className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800 rounded-lg p-6">
            <h3 className="text-lg font-thin text-white mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Pipeline Flow
            </h3>
            <div className="flex items-center justify-between text-sm font-thin">
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 bg-neutral-800 rounded-lg">
                  <Database className="w-5 h-5 text-blue-400" />
                </div>
                <span className="text-neutral-400">Source DB</span>
              </div>
              <div className="h-px flex-1 bg-neutral-800 mx-4" />
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 bg-neutral-800 rounded-lg">
                  <Database className="w-5 h-5 text-green-400" />
                </div>
                <span className="text-neutral-400">Canonizer</span>
              </div>
              <div className="h-px flex-1 bg-neutral-800 mx-4" />
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 bg-neutral-800 rounded-lg">
                  <Scissors className="w-5 h-5 text-yellow-400" />
                </div>
                <span className="text-neutral-400">Chunker</span>
              </div>
              <div className="h-px flex-1 bg-neutral-800 mx-4" />
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 bg-neutral-800 rounded-lg">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                </div>
                <span className="text-neutral-400">Indexer</span>
              </div>
              <div className="h-px flex-1 bg-neutral-800 mx-4" />
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 bg-neutral-800 rounded-lg">
                  <Sparkles className="w-5 h-5 text-pink-400" />
                </div>
                <span className="text-neutral-400">Pinecone</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
