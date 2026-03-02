# NPI Negotiation Letter Generator — Summary

## Overview
A 4-step wizard that transforms home inspection reports into professional repair negotiation letters using AI.

## Architecture
- **Frontend**: Single-page React app with 4 wizard steps, auto-saves to localStorage
- **Backend**: Two Next.js API routes — one for report parsing, one for streaming letter generation
- **AI**: Claude claude-sonnet-4-20250514 for both defect extraction (structured JSON) and letter generation (streaming SSE)

## Key Design Decisions
- Streaming SSE for letter generation (key UX feature — watch it type)
- No database — all state in React + localStorage for simplicity
- Per-item request types (repair/credit/reduction) for granular control
- Demo report included for immediate testing without real inspection data
- Word (.docx) export using `docx` npm package for real estate agent compatibility

## Files
- `app/page.tsx` — Main wizard orchestrator with state management
- `app/components/Step1-4*.tsx` — Individual wizard step components
- `app/api/parse-report/route.ts` — PDF/text parsing + Claude defect extraction
- `app/api/generate-letter/route.ts` — Streaming letter generation
- `app/types.ts` — Shared TypeScript types
- `app/demo-report.ts` — Sample inspection report for testing
