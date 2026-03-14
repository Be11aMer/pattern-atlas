# Development Guide

This guide is intended for developers who wish to contribute to the Pattern Atlas, understand its architecture, or simply run it locally for modification.

## Tech Stack Overview

- **React:** The front-end library used for assembling UI components.
- **Vite:** Next-generation front-end tooling for fast local development and optimized production builds.
- **CSS:** Plain vanilla CSS resets combined with React inline styles for components.
- **Third Party Integrations:** Local `fetch` wrappers for [Anthropic's Claude API](https://docs.anthropic.com/en/api/) and [Ollama API](https://github.com/ollama/ollama/blob/main/docs/api.md).

## Project Structure

The codebase is organized into concerns inside the `src/` directory.

- `components/`
  - `atlas/`: The core pattern explorer. Houses components like the search bar, comparison view (`CompareView.jsx`), decision helper (`DecideHelper.jsx`), `PatternCard.jsx`, and the AI chatbot (`AIChatPanel.jsx`).
  - `diagrams/`: Contains raw functional components returning SVGs that make up the `ClassDiagrams` and `SequenceDiagrams` mapped by pattern ID.
  - `landing/`: Reusable components and layout for the marketing landing page (`LandingPage.jsx`).
  - `setup/`: The onboarding logic to establish an AI connection (`SetupScreen.jsx`, `OllamaWizard.jsx`).
  - `ui/`: Generic reusable building blocks across features (e.g. `CodeBlock.jsx`).
- `context/`
  - `AIContext.jsx`: React context logic controlling global AI interactions. Responsible for securely setting connection API keys in `sessionStorage` and formatting outbound network queries to the user's preferred LLM server.
- `data/`
  - Hardcoded configuration files storing all text blobs.
  - `patterns.js`: The central master array `PATTERNS` defining all structured pattern metadata (what it is, tradeoffs, sequence graphs, example codes).
  - `problems.js`: The central configuration mapping real-world problem statements (for the Decision Helper) to the corresponding exact pattern IDs in `patterns.js`.
  - `ai-models.js`: Constants and settings strictly related to available endpoints for AI logic.
  - `theme.js`: Shared constant JSON structure mapping colors and themes to components.
- `index.css`: Baseline global resets and custom shared animations like `fadeIn` and `glow`.

## Guide: Adding a New Pattern

The app dynamically fetches its list by pulling from `PATTERNS` inside `src/data/patterns.js`.

To officially add a new Pattern:

1. **Definine the Metadata:** Open `src/data/patterns.js`. Append a new object to the end of the exported array. Ensure you assign a unique string value to the `id` field.
2. **Draft the Code Snippet:** Ensure the `code:` string utilizes the block string delimiter \` and closes cleanly.
3. **Register Diagrams:**
   - Open `src/components/diagrams/ClassDiagrams.jsx`. Append a key matching the new pattern `id` and return the SVG structure.
   - If a sequence diagram belongs, append it to `src/components/diagrams/SequenceDiagrams.jsx`.
4. **Hook it to problems:** Open `src/data/problems.js`. Add references to the new `id` field within relevant arrays or create new real-world problem keys pointing to the pattern array.

## Security Controls

As specified inside `README.md`, do **not** add dependencies that store telemetry data or persist data unexpectedly.
- `localStorage` is forbidden for any API Key handling.
- Be careful with `dangerouslySetInnerHTML`. We map string responses safely using basic `split` arrays into standard primitive DOM blocks intentionally.
