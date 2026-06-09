# Roje — Chart Trade Gatekeeper

Professional chart analysis system that filters trades using a strict two-phase scorecard.  
Upload a TradingView chart screenshot → get a structured LONG/SHORT/NO-TRADE verdict with entry, stop, targets, and R:R.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add your OpenAI API key:**
   ```bash
   # Edit .env file
   OPENAI_API_KEY=sk-your-key-here
   ```

3. **Run the app:**
   ```bash
   npm run dev
   ```
   This starts both the Express backend (port 3001) and Vite frontend (port 5173).

4. **Open:** http://localhost:5173

## Usage

1. Upload or paste (Ctrl+V) a chart screenshot from TradingView
2. Optionally add a note (symbol, intended direction, emotional state)
3. Click "Analizo Chart-in"
4. Review the structured analysis: red flags → green lights → trade plan → verdict

## How it works

- **Hapi 1 (Red Flags):** 6 dealbreakers — any one present = NO-TRADE
- **Hapi 2 (Green Lights):** 8 criteria scored — need ≥7/8
- **Trade Plan:** Entry, Stop, Target 1 & 2, R:R (must be ≥ 2.0)
- **Verdict:** 🟢 Valid Setup / 🟡 Skip / 🔴 No Trade

Default answer is always **NO-TRADE**. A setup must earn the green verdict.

## Tech Stack

- React + Vite + TailwindCSS (frontend)
- Express.js (backend API)
- OpenAI GPT-4o Vision (chart analysis)
