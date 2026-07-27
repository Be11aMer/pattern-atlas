# Pattern Atlas

An interactive reference tool for software engineers to explore, compare, and understand design patterns. Featuring UML diagrams, implementation sketches, tradeoff analysis, and an AI assistant powered by Claude (BYOK) or local models via Ollama.

## Screenshots

<p align="center">
  <img src="./docs/screenshots/main-view.png" alt="Main View" width="800"/>
  <br/><em>Main pattern browser and documentation view</em>
</p>

<p align="center">
  <img src="./docs/screenshots/comparison.png" alt="Side-by-Side Comparison" width="800"/>
  <br/><em>Compare two design patterns side-by-side</em>
</p>

<p align="center">
  <img src="./docs/screenshots/ask-ai.png" alt="Ask AI" width="800"/>
  <br/><em>Contextual AI assistant for pattern-specific questions</em>
</p>

<p align="center">
  <img src="./docs/screenshots/ai-response.png" alt="AI Response" width="800"/>
  <br/><em>AI-generated explanations</em>
</p>

<p align="center">
  <img src="./docs/screenshots/setup-local-ai.png" alt="Setup Local AI" width="800"/>
  <br/><em>Setup completely local and private AI via Ollama</em>
</p>

## Features

- **21 Fully Documented Patterns:** Covers essential Creational, Structural, Behavioral, and Architectural patterns.
- **AI Q&A Assistant:** Ask contextualized questions about any pattern.
  - BYOK (Bring Your Own Key) for Anthropic's Claude.
  - Connect to local Ollama nodes for absolute privacy (Qwen 2.5 Coder, DeepSeek R1, Llama 3.2).
- **Side-by-Side Comparison:** Compare intent, use cases, and tradeoffs between any two patterns.
- **Decision Helper:** Problem-driven navigation to automatically suggest the correct patterns for your current architecture bottleneck.
- **Keyboard-First Navigation:** Press `/` to search, numbers `1-5` to navigate pattern tabs, and `Escape` to close.
- **Security by Design:** Client-side only. API credentials are kept in volatile Session Storage to prevent credential leaking, conforming to OWASP Top 10 mitigation strategies. 

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Be11aMer/pattern-atlas.git
   cd pattern-atlas
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

### Using Local AI (Ollama)
If you want to use the completely offline, privacy-first AI provider:
1. Install [Ollama](https://ollama.ai).
2. Start your desired model, for example: `ollama run qwen2.5-coder:7b`
3. Configure the Ollama server to accept cross-origin requests from the web app:
   ```bash
   # On macOS/Linux:
   export OLLAMA_ORIGINS="http://localhost:5173"
   ollama serve
   ```
4. In Pattern Atlas, click "Setup AI" and select the Ollama Local option.

## Security Practices (Security by Design)

This application was engineered with a privacy-first, secure approach adhering to **OWASP Top 10** guidelines:
- **No Backend Analytics/Storage:** The application is a static Single Page Application (SPA). No analytics or telemetry tracks your usage.
- **Secure Credential Handling (A07:2021 Identification and Authentication Failures):** For the BYOK Claude integration, API keys are stored strictly in `sessionStorage` instead of `localStorage`. This guarantees credentials are wiped as soon as the browsing context is closed, mitigating local credential harvesting attacks.
- **Cross-Site Scripting (XSS) Prevention (A03:2021 Injection):** No arbitrary HTML from AI generation is passed through `dangerouslySetInnerHTML`. Custom parsers safely map AI response markdown structures onto safe React rendering primitives.
- **Strict Network Boundaries:** Utilizing Ollama ensures sensitive architecture questions and code never leave your machine or corporate network.

## Documentation

For developers looking to extend the features, add new patterns, or understand the system architecture, please read the [Developer Documentation](./docs/DEVELOPMENT.md).

## Deployment

The application compiles to a set of static files and runs on any static host — Render, Netlify, Vercel, or Cloudflare.

```bash
npm run build
```

Then configure your deployment platform to serve the `dist/` directory.

### Cloudflare Workers

The repository ships a `wrangler.jsonc` that deploys the built app as a Worker
with static assets, rather than as a static-only bucket. The build output is
served straight from Cloudflare's edge, and `not_found_handling` is set to
`single-page-application`, so any path that doesn't match a file returns
`index.html` — no `_redirects` file and no redirect loops.

```bash
npm run cf:preview   # build, then serve the Worker locally on 127.0.0.1:8787
npm run cf:deploy    # build, then deploy to Cloudflare
```

`cf:deploy` requires a one-time `npx wrangler login` (or a `CLOUDFLARE_API_TOKEN`
in CI). Node 20.19+ / 22.12+ is required by Vite 8; `.node-version` pins the
build to Node 22 so hosted builds don't fall back to an older default.

Because this is a Worker and not a static bucket, server-side behaviour can be
added later without changing hosts — add a `main` entry to `wrangler.jsonc` and
the Worker handles any request that doesn't match a static asset.

### A note on Ollama in a hosted deployment

The Ollama provider talks to `http://localhost:11434` from the browser. That
works when the app is served over `http://localhost:5173` in development, but
once the app is served over HTTPS the request crosses from a secure origin to a
plaintext local one:

- Chrome and Edge treat `localhost` as trustworthy, but local network access
  checks may prompt or block the request.
- Safari blocks it outright.
- `OLLAMA_ORIGINS` must list the deployed origin (e.g.
  `https://pattern-atlas.<subdomain>.workers.dev`), not `http://localhost:5173`.

This is a browser security boundary, not a Cloudflare limitation — it applies to
any HTTPS host. The Claude (BYOK) provider is unaffected: the Anthropic API
serves CORS for direct browser calls, so no proxy is needed.

## License

MIT License. See `LICENSE` for details.
