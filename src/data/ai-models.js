export const OLLAMA_MODELS = [
  { id:"qwen2.5-coder:7b", name:"Qwen 2.5 Coder 7B", size:"4.7 GB", ram:"8 GB", tag:"RECOMMENDED", tagColor:"#34d399",
    desc:"Best balance of code understanding and speed. Excellent at explaining patterns and generating examples.",
    strengths:["Code explanation","Pattern comparison","TypeScript/Java examples"], pullCmd:"ollama pull qwen2.5-coder:7b" },
  { id:"deepseek-r1:8b",   name:"DeepSeek R1 8B",    size:"4.9 GB", ram:"8 GB", tag:"REASONING",   tagColor:"#a78bfa",
    desc:"Thinking model — reasons step-by-step. Better for ‘why’ questions and architecture tradeoffs.",
    strengths:["Architectural reasoning","Tradeoff analysis","Complex why questions"], pullCmd:"ollama pull deepseek-r1:8b" },
  { id:"llama3.2:3b",      name:"Llama 3.2 3B",      size:"2.0 GB", ram:"4 GB", tag:"LIGHTWEIGHT",  tagColor:"#fb923c",
    desc:"Ultra-light for older hardware. Good for quick definitions and simple Q&A.",
    strengths:["Quick definitions","Low RAM usage","Fast responses"], pullCmd:"ollama pull llama3.2:3b" },
];
