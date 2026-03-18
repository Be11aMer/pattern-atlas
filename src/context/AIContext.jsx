import { createContext, useContext, useState, useCallback } from 'react';

const AICtx = createContext(null);
export const useAI = () => useContext(AICtx);

export function AIProvider({ children }) {
  const [provider, setProviderState] = useState(() => {
    try { 
      // Security Improvement: Switch to sessionStorage instead of localStorage to ensure API keys 
      // do not persist across browser closures (OWASP Top 10 - Mitigation against localized credential leakage)
      const s = sessionStorage.getItem("pa_provider"); 
      return s ? JSON.parse(s) : null; 
    } catch { return null; }
  });

  const setProvider = useCallback((p) => {
    setProviderState(p);
    try { 
      if (p) sessionStorage.setItem("pa_provider", JSON.stringify(p)); 
      else sessionStorage.removeItem("pa_provider"); 
    } catch {}
  }, []);

  const sendMessage = useCallback(async (messages, systemPrompt) => {
    if (!provider || provider.type === "none") throw new Error("No AI provider configured");
    if (provider.type === "claude") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers: { "Content-Type": "application/json", "x-api-key": provider.apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model:"claude-haiku-4-5-20251001", max_tokens:1000, system:systemPrompt, messages }),
      });
      if (!res.ok) { const e = await res.json().catch(()=>({})); throw new Error(e?.error?.message ?? `Claude error ${res.status}`); }
      const d = await res.json();
      return d.content?.find(b=>b.type==="text")?.text ?? "";
    }
    if (provider.type === "ollama") {
      const res = await fetch("http://localhost:11434/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ model:provider.model, stream:false, messages:[{role:"system",content:systemPrompt},...messages] }),
      });
      if (!res.ok) throw new Error(`Ollama error ${res.status}`);
      const d = await res.json();
      return d.message?.content ?? "";
    }
    throw new Error("Unknown provider");
  }, [provider]);

  return <AICtx.Provider value={{ provider, setProvider, sendMessage }}>{children}</AICtx.Provider>;
}
