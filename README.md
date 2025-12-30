# Harper Worker

A memory processing system that chunks, indexes, and retrieves data using vector embeddings.

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Cloudflare account (for deployment)
- OpenAI API key (for embeddings)
- Pinecone API key (for vector storage)

## Setup

### 1. Install dependencies

```bash
# Root dependencies (worker)
npm install

# Frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Database setup

Create a PostgreSQL database and run the migrations:

```bash
psql -d your_database_name -f migrations/001_create_memory_events.sql
psql -d your_database_name -f migrations/002_create_memory_chunks.sql
psql -d your_database_name -f migrations/003_create_worker_checkpoints.sql
```

### 3. Configure environment

Update `wrangler.toml` with your Hyperdrive ID, or set up local development:

```toml
localConnectionString = "postgres://user:password@localhost:5432/your_database"
```

Create a `.dev.vars` file in the root directory:

```
DATABASE_URL=postgres://user:password@localhost:5432/your_database
OPENAI_API_KEY=your_openai_key
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX_NAME=your_index_name
```

### 4. Run the worker

```bash
wrangler dev
```

The worker will be available at `http://localhost:8787`

### 5. Run the frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Usage

- **Health check**: `GET http://localhost:8787/health`
- **Run chunking**: `POST http://localhost:8787/admin/chunk`
- **Run indexing**: `POST http://localhost:8787/admin/index`
- **Search**: `GET http://localhost:8787/search?q=your_query`
- **Stats**: `GET http://localhost:8787/admin/stats`

## Deploy

```bash
wrangler deploy
```

Make sure to configure your production environment variables in Cloudflare Dashboard.

