# NPI Negotiation Letter Generator

AI-powered repair request letter generator for home inspection negotiations. Built for [Noble Property Inspections](https://nobleinspections.com).

## What It Does

After a home inspection, buyers need to negotiate repairs with the seller. This app lets you:

1. **Import** an inspection report (paste text or upload PDF)
2. **Review** AI-extracted defects grouped by category with severity ratings
3. **Customize** letter tone, request types, and cost estimates
4. **Generate** a professionally worded repair request letter with streaming AI output

## Features

- 🤖 **AI-Powered Analysis** — Claude extracts and categorizes all defects from inspection reports
- 📄 **PDF Upload** — Upload PDF inspection reports for automatic text extraction
- ✅ **Smart Selection** — Quick-select critical/major findings, edit descriptions inline
- 🎯 **Per-Item Control** — Set repair/credit/reduction request type globally or per finding
- 📝 **Streaming Generation** — Watch the letter generate in real-time
- 📋 **Multiple Export Formats** — Copy, Word (.docx), PDF, or email draft
- 💾 **Auto-Save** — Draft saved to localStorage, survives page refresh
- 📱 **Mobile Responsive** — Works on desktop and mobile
- 🎨 **NPI Branded** — Navy #1B2A4A and gold #C9A84C color scheme

## Quick Start

```bash
npm install
cp .env.example .env.local  # Add your Anthropic API key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **"Load Demo Report"** to test the full flow.

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Claude API (Anthropic) for AI analysis and letter generation
- `pdf-parse` for PDF text extraction
- `docx` for Word document export
- `jspdf` for PDF export

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key |

## API Routes

- `POST /api/parse-report` — Analyzes inspection report text/PDF, returns structured findings
- `POST /api/generate-letter` — Generates repair request letter (SSE streaming)
