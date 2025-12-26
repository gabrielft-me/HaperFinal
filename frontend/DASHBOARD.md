# Harper Worker Dashboard

Ultra-modern dashboard for managing indexing, chunking, and RAG pipelines in the Harper Worker system.

## Features

- **Dark Theme**: Sleek black background with thin fonts and subtle lines
- **Pipeline Management**: Execute canonizer, chunking, and indexing pipelines with visual feedback
- **RAG Search**: Perform semantic searches across indexed vectors
- **Real-time Status**: Monitor backend health and connection status
- **Modern UI**: Built with Framer Motion animations, Lucide icons, and Tailwind CSS

## Tech Stack

- **Next.js 16.1.1** - React framework with App Router
- **React 19.2.3** - Latest React with server components
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons
- **React Query** - Data fetching and state management
- **Recharts** - Data visualization
- **Sonner** - Toast notifications
- **date-fns** - Date formatting

## Getting Started

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env.local` file (already created):

```env
NEXT_PUBLIC_API_URL=http://localhost:8787
```

Update the URL to match your Harper Worker backend.

### 3. Start the Backend

Make sure your Harper Worker backend is running:

```bash
# In the root directory
npm run dev
```

### 4. Start the Frontend

```bash
cd frontend
npm run dev
```

The dashboard will be available at `http://localhost:3000/dashboard`

## Dashboard Sections

### Pipeline Cards

Three main pipelines that can be executed independently:

1. **Canonizer Pipeline**
   - Extracts and normalizes events from source tables
   - Processes: companies, quotes, emails, phone calls
   - Output: Canonical memory events in `memory_events` table

2. **Chunking Pipeline**
   - Splits canonical events into optimized chunks
   - Uses intelligent strategies: sections, paragraphs, overlap
   - Output: Memory chunks in `memory_chunks` table

3. **Indexing Pipeline**
   - Generates embeddings using OpenAI
   - Indexes chunks into Pinecone vector database
   - Enables semantic search capabilities

### RAG Search Panel

- **Query Input**: Enter natural language search queries
- **Company Filter**: Optional company_id filter
- **Results Display**: Shows matching chunks with:
  - Relevance score
  - Source type and title
  - Timestamp
  - Full text content

### Status Indicator

- **Backend Health**: Real-time connection monitoring
- **Endpoint Display**: Shows current API URL
- **Last Check**: Timestamp of last health check
- **Auto-refresh**: Checks every 30 seconds

### Pipeline Flow Visualization

Visual representation of the complete data flow:

```
Source DB → Canonizer → Chunker → Indexer → Pinecone
```

## Components Structure

```
src/
├── app/
│   ├── dashboard/
│   │   └── page.tsx           # Main dashboard page
│   ├── layout.tsx             # Root layout with QueryProvider
│   └── globals.css            # Global styles
├── components/
│   ├── dashboard/
│   │   ├── PipelineCard.tsx   # Pipeline execution card
│   │   ├── SearchPanel.tsx    # RAG search interface
│   │   ├── StatusIndicator.tsx # Backend health monitor
│   │   └── StatsCard.tsx      # Statistics display
│   ├── ui/
│   │   ├── Card.tsx           # Base card component
│   │   ├── Button.tsx         # Button with variants
│   │   └── Badge.tsx          # Status badges
│   └── providers/
│       └── QueryProvider.tsx  # React Query setup
└── lib/
    └── api.ts                 # API client functions
```

## API Integration

The dashboard integrates with these backend endpoints:

- `GET /health` - Health check
- `POST /admin/run` - Run canonizer pipeline
- `POST /admin/chunk` - Run chunking pipeline
- `POST /admin/index` - Run indexing pipeline
- `GET /search?q=<query>&company_id=<id>` - Vector search

## Customization

### Theme Colors

Edit `frontend/src/app/globals.css` to customize colors:

```css
/* Example: Change accent color */
.text-neutral-400 {
  @apply text-blue-400;
}
```

### API Base URL

Update `NEXT_PUBLIC_API_URL` in `.env.local` for production:

```env
NEXT_PUBLIC_API_URL=https://your-worker.workers.dev
```

### Add New Stats

Edit `StatsCard` components in `dashboard/page.tsx`:

```tsx
<StatsCard
  title="Your Metric"
  value="123"
  icon={YourIcon}
  trend={{ value: 5, isPositive: true }}
/>
```

## Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload
2. **Error Handling**: All API calls include error boundaries
3. **Loading States**: Pipelines show loading spinners and disable buttons
4. **Animations**: Cards and panels use Framer Motion for smooth UX
5. **Responsive**: Dashboard adapts to mobile, tablet, and desktop

## Troubleshooting

### Backend Connection Failed

- Verify backend is running: `npm run dev` in root directory
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure CORS is configured in backend

### Pipelines Not Running

- Check backend logs for errors
- Verify database connection (Hyperdrive or DATABASE_URL)
- Ensure required env vars are set (OPENAI_API_KEY, PINECONE_API_KEY)

### Search Not Returning Results

- Run all pipelines in order: Canonizer → Chunking → Indexing
- Verify Pinecone index has vectors
- Check OpenAI API key is valid

## Production Deployment

### Frontend (Vercel)

```bash
cd frontend
vercel deploy
```

### Backend (Cloudflare Workers)

```bash
# In root directory
npm run deploy
```

Update `NEXT_PUBLIC_API_URL` to your production worker URL.

## Performance

- **Bundle Size**: Optimized with Next.js automatic code splitting
- **Caching**: React Query caches API responses for 1 minute
- **Animations**: GPU-accelerated with Framer Motion
- **Images**: None used, icon-based UI for fast loading

## License

Part of the Harper Worker project.
