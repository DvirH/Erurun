# Ereuron (ערעורון) - Traffic Fine Appeal Platform

## Tech Stack
- **Framework**: Next.js (App Router) + React + TypeScript
- **UI**: shadcn/ui + Tailwind CSS v4
- **AI Models**:
  - Gemini 3.1 Pro Preview — fine document data extraction
  - ChatGPT 5.2 (OpenAI Responses API) — lawyer agent for appeal generation
- **Process Management**: PM2

## Project Structure
```
src/
├── app/              # Next.js App Router
│   ├── api/extract/  # POST: file upload → Gemini extraction
│   ├── api/appeal/   # POST: fine data → streaming appeal letter
│   ├── layout.tsx    # RTL Hebrew layout (Rubik font)
│   ├── page.tsx      # Main chat page
│   └── globals.css   # RTL styles, chat bubbles, streaming cursor
├── components/chat/  # Chat UI components
├── hooks/useChat.ts  # Chat state machine hook
└── lib/
    ├── types.ts      # FineData, ChatMessage, etc.
    ├── constants.ts  # Prompts, labels, accepted file types
    ├── gemini.ts     # Gemini extraction with retry logic
    ├── openai.ts     # OpenAI Responses API streaming
    └── utils.ts      # shadcn cn() utility
```

## Key Design Decisions
- **RTL-first**: `dir="rtl"` and `lang="he"` on the HTML element
- **Chat-based UX**: State machine with phases: upload → extracting → confirm → evidence → appealing → done
- **Streaming**: Appeal responses stream via ReadableStream to show real-time generation
- **Editable extraction**: Users can edit extracted fine data before submitting appeal
- **File support**: PDF, JPEG, PNG, WebP via Gemini's multimodal capabilities

## Commands
- `npm run dev` — development server
- `npm run build` — production build
- `pm2 start ecosystem.config.js` — production with PM2

## Environment Variables
- `GEMINI_API_KEY` — Google Gemini API key
- `OPENAI_API_KEY` — OpenAI API key
