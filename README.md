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
  <br/><em>Detailed AI-generated explanations</em>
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

The application compiles to a set of static files and is optimized to run effortlessly on static hosting services like Render, Netlify, or Vercel.

```bash
npm run build
```

Then configure your deployment platform to serve the `dist/` directory.

## License

MIT License. See `LICENSE` for details.
