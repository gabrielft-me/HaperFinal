// API client for Harper Worker backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

export interface PipelineResponse {
  success: boolean;
  message?: string;
  processed?: number;
  error?: string;
}

export interface SearchResult {
  text: string;
  score: number;
  source: {
    type: string;
    title: string;
    occurred_at: string;
  };
}

export interface HealthResponse {
  status: string;
  timestamp: string;
}

export interface QuickStats {
  total_events: number;
  total_chunks: number;
  indexed_chunks: number;
  pending_chunks: number;
}

export interface SystemStats {
  total_events: number;
  total_chunks: number;
  indexed_chunks: number;
  pending_chunks: number;
  events_by_type: Record<string, number>;
  recent_activity: {
    events_last_24h: number;
    chunks_last_24h: number;
    indexed_last_24h: number;
  };
}

export interface CheckpointRow {
  worker_name: string;
  source_table: string;
  cursor_ts: string;
  cursor_id: string;
  updated_at: string;
}

/**
 * Run the canonizer pipeline (extract and normalize events)
 */
export async function runCanonizerPipeline(): Promise<PipelineResponse> {
  const response = await fetch(`${API_BASE_URL}/admin/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to run canonizer: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Run the chunking pipeline (split events into chunks)
 */
export async function runChunkingPipeline(): Promise<PipelineResponse> {
  const response = await fetch(`${API_BASE_URL}/admin/chunk`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to run chunking: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Run the indexing pipeline (generate embeddings and index to Pinecone)
 */
export async function runIndexingPipeline(): Promise<PipelineResponse> {
  const response = await fetch(`${API_BASE_URL}/admin/index`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to run indexing: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Perform RAG search
 */
export async function performSearch(
  query: string,
  companyId?: string
): Promise<SearchResult[]> {
  const params = new URLSearchParams({ q: query });
  if (companyId) {
    params.append('company_id', companyId);
  }

  const response = await fetch(`${API_BASE_URL}/search?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Search failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Check backend health
 */
export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error(`Health check failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get quick statistics (lightweight)
 */
export async function getQuickStats(): Promise<QuickStats> {
  const response = await fetch(`${API_BASE_URL}/admin/stats/quick`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get stats: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get detailed system statistics
 */
export async function getSystemStats(): Promise<SystemStats> {
  const response = await fetch(`${API_BASE_URL}/admin/stats`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get stats: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get checkpoints for a worker
 */
export async function getCheckpoints(workerName?: string): Promise<CheckpointRow[]> {
  const params = workerName ? `?worker=${workerName}` : '';
  const response = await fetch(`${API_BASE_URL}/admin/checkpoints${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get checkpoints: ${response.statusText}`);
  }

  return response.json();
}

export interface ChatResponse {
  answer: string;
  sources?: Array<{
    title: string;
    type: string;
    score: number;
  }>;
}

/**
 * Send a chat message and get AI response
 */
export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    throw new Error(`Chat request failed: ${response.statusText}`);
  }

  return response.json();
}
