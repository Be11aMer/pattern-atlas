import { useState } from 'react';
import { CAT } from '../../data/theme';

const FEATURE_CARDS = [
  {
    icon: "◈",
    color: "#38bdf8",
    title: "21 Patterns, Fully Documented",
    body: "Every GoF pattern plus key architectural patterns — each with a precise definition, UML class diagram, sequence diagram where it matters, TypeScript implementation sketch, real-world examples, and tradeoff analysis.",
  },
  {
    icon: "⬡",
    color: "#34d399",
    title: "AI Q&A — BYOK or Local",
    body: "Ask anything about any pattern. Bring your own Claude API key, or run a local model via Ollama (Qwen 2.5 Coder, DeepSeek R1, Llama 3.2) — zero data leaves your machine when using Ollama.",
  },
  {
    icon: "⇄",
    color: "#a78bfa",
    title: "Side-by-Side Compare",
    body: "Select any two patterns and compare them across intent, use cases, participants, and tradeoffs in a structured table. Built for architecture discussions and design reviews.",
  },
  {
    icon: "🎯",
    color: "#fb923c",
    title: "Decision Helper",
    body: "Describe your problem — 'I need to clone expensive objects' or 'I need to reduce coupling between many objects' — and get pattern recommendations with one-click navigation.",
  },
  {
    icon: "◫",
    color: "#38bdf8",
    title: "UML Diagrams Inline",
    body: "Every pattern ships with a hand-authored SVG class diagram. Sequence diagrams are included for patterns where the interaction flow is the key insight — Factory Method, CoR, Observer, Mediator, and more.",
  },
  {
    icon: "⌨",
    color: "#34d399",
    title: "Keyboard-First Navigation",
    body: "Press / to search from anywhere. Use 1–5 to switch tabs inside an open card. Esc to collapse. Designed to stay out of your way when you just need a quick answer.",
  },
];

const WHO_CARDS = [
  {
    role: "Junior / Mid Engineers",
    color: "#38bdf8",
    points: [
      "Learn what each pattern actually solves — not just its structure",
      "Understand when NOT to use a pattern (just as important)",
      "Ask the AI to explain diagrams or generate examples in your language",
      "Use it as a study aid alongside any course or book",
    ],
  },
  {
    role: "Senior Engineers & Tech Leads",
    color: "#a78bfa",
    points: [
      "Quick reference during architecture discussions and code reviews",
      "Compare two patterns side-by-side before a team decision",
      "Explain a pattern choice to stakeholders with the Decision Helper",
      "Use the 'confused with' section to head off common misapplications",
    ],
  },
  {
    role: "Engineering Teams",
    color: "#34d399",
    points: [
      "Shared reference during design sessions — open on a shared screen",
      "Onboard new team members with a consistent, opinionated reference",
      "Run Ollama locally for air-gapped or privacy-sensitive environments",
      "The compare view is built specifically for team alignment discussions",
    ],
  },
];

const PATTERN_PREVIEW = [
  { name:"Singleton",       cat:"Creational",    color:"#38bdf8" },
  { name:"Abstract Factory",cat:"Creational",    color:"#38bdf8" },
  { name:"Builder",         cat:"Creational",    color:"#38bdf8" },
  { name:"Prototype",       cat:"Creational",    color:"#38bdf8" },
  { name:"Adapter",         cat:"Structural",    color:"#a78bfa" },
  { name:"Decorator",       cat:"Structural",    color:"#a78bfa" },
  { name:"Composite",       cat:"Structural",    color:"#a78bfa" },
  { name:"Facade",          cat:"Structural",    color:"#a78bfa" },
  { name:"Proxy",           cat:"Structural",    color:"#a78bfa" },
  { name:"Strategy",        cat:"Behavioral",    color:"#34d399" },
  { name:"Observer",        cat:"Behavioral",    color:"#34d399" },
  { name:"Chain of Resp.",  cat:"Behavioral",    color:"#34d399" },
  { name:"Command",         cat:"Behavioral",    color:"#34d399" },
  { name:"State",           cat:"Behavioral",    color:"#34d399" },
  { name:"Mediator",        cat:"Behavioral",    color:"#34d399" },
  { name:"Template Method", cat:"Behavioral",    color:"#34d399" },
  { name:"MVC",             cat:"Architectural", color:"#fb923c" },
  { name:"Repository",      cat:"Architectural", color:"#fb923c" },
  { name:"CQRS",            cat:"Architectural", color:"#fb923c" },
  { name:"Event Sourcing",  cat:"Architectural", color:"#fb923c" },
  { name:"Factory Method",  cat:"Creational",    color:"#38bdf8" },
];

export function LandingPage({ onEnter }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div style={{
      minHeight:"100vh", background:"#0b0c10", color:"#e8eaf0",
      fontFamily:"Inter,sans-serif", overflowX:"hidden",
    }}>
      {/* ── NAV ── */}
      <nav style={{
        position:"sticky", top:0, zIndex:20,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"1rem 2rem",
        background:"rgba(11,12,16,0.9)", backdropFilter:"blur(10px)",
        borderBottom:"1px solid #1e2230",
      }}>
        <div style={{display:"flex",alignItems:"center",gap:"0.75rem"}}>
          <div style={{
            fontSize:"0.58rem",letterSpacing:"3px",color:"#38bdf8",
            border:"1px solid rgba(56,189,248,0.3)",padding:"2px 9px",
            borderRadius:2,fontFamily:"JetBrains Mono,monospace",
          }}>PATTERN ATLAS</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
          <a href="https://github.com/Be11aMer/pattern-atlas.git" target="_blank" rel="noreferrer" style={{fontSize:"0.78rem",color:"#6b7280",textDecoration:"none",fontFamily:"JetBrains Mono,monospace",transition:"color 0.2s"}}
            onMouseEnter={e=>e.target.style.color="#e8eaf0"} onMouseLeave={e=>e.target.style.color="#6b7280"}>
            GitHub
          </a>
          <button onClick={onEnter} style={{
            padding:"6px 18px", borderRadius:7,
            border:"1px solid rgba(56,189,248,0.4)",
            background:"rgba(56,189,248,0.1)", color:"#38bdf8",
            cursor:"pointer", fontSize:"0.82rem",
            fontFamily:"Inter,sans-serif", fontWeight:700,
            transition:"all 0.2s",
          }}
            onMouseEnter={e=>{e.target.style.background="rgba(56,189,248,0.2)";e.target.style.borderColor="rgba(56,189,248,0.7)"}}
            onMouseLeave={e=>{e.target.style.background="rgba(56,189,248,0.1)";e.target.style.borderColor="rgba(56,189,248,0.4)"}}
          >Open App →</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        padding:"5rem 2rem 4rem",
        maxWidth:900, margin:"0 auto",
        textAlign:"center",
        animation:"fadeUp 0.6s ease both",
      }}>
        <div style={{
          display:"inline-flex", alignItems:"center", gap:"0.5rem",
          background:"rgba(56,189,248,0.07)", border:"1px solid rgba(56,189,248,0.2)",
          borderRadius:20, padding:"4px 14px", marginBottom:"1.75rem",
        }}>
          <div style={{width:6,height:6,borderRadius:"50%",background:"#38bdf8",animation:"pulse 2s infinite"}}/>
          <span style={{fontSize:"0.72rem",color:"#38bdf8",fontFamily:"JetBrains Mono,monospace",letterSpacing:"1px"}}>
            21 PATTERNS · AI-POWERED · BYOK + OLLAMA
          </span>
        </div>

        <h1 style={{
          fontSize:"clamp(2.4rem,6vw,4.2rem)",
          fontWeight:800, lineHeight:1.08, letterSpacing:"-0.02em",
          marginBottom:"1.5rem",
        }}>
          <span style={{
            background:"linear-gradient(135deg,#fff 40%,#38bdf8 100%)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
          }}>Design Patterns,</span>
          <br/>
          <span style={{
            background:"linear-gradient(135deg,#a78bfa 0%,#34d399 100%)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
          }}>finally explained well.</span>
        </h1>

        <p style={{
          fontSize:"clamp(1rem,2vw,1.2rem)", color:"#8892a4",
          lineHeight:1.7, maxWidth:640, margin:"0 auto 2.5rem",
        }}>
          An interactive reference for software engineers — UML diagrams, implementation sketches,
          tradeoff analysis, and an AI assistant that answers questions about any pattern using
          Claude or a local Ollama model.
        </p>

        <div style={{display:"flex",gap:"0.875rem",justifyContent:"center",flexWrap:"wrap"}}>
          <button onClick={onEnter} style={{
            padding:"12px 32px", borderRadius:8,
            border:"1px solid rgba(56,189,248,0.5)",
            background:"rgba(56,189,248,0.12)", color:"#38bdf8",
            cursor:"pointer", fontSize:"0.95rem",
            fontFamily:"Inter,sans-serif", fontWeight:700,
            transition:"all 0.2s", letterSpacing:"0.01em",
          }}
            onMouseEnter={e=>{e.target.style.background="rgba(56,189,248,0.22)";e.target.style.transform="translateY(-1px)"}}
            onMouseLeave={e=>{e.target.style.background="rgba(56,189,248,0.12)";e.target.style.transform="translateY(0)"}}
          >
            Open Pattern Atlas →
          </button>
          <button onClick={onEnter} style={{
            padding:"12px 28px", borderRadius:8,
            border:"1px solid #1e2230",
            background:"transparent", color:"#6b7280",
            cursor:"pointer", fontSize:"0.95rem",
            fontFamily:"Inter,sans-serif", fontWeight:600,
            transition:"all 0.2s",
          }}
            onMouseEnter={e=>{e.target.style.color="#e8eaf0";e.target.style.borderColor="#4b5563"}}
            onMouseLeave={e=>{e.target.style.color="#6b7280";e.target.style.borderColor="#1e2230"}}
          >
            No account needed
          </button>
        </div>

        <div style={{
          display:"flex", gap:"2rem", justifyContent:"center",
          marginTop:"3.5rem", flexWrap:"wrap",
        }}>
          {[
            ["21","Patterns covered"],
            ["4","Categories"],
            ["8+","Sequence diagrams"],
            ["3","AI providers"],
          ].map(([n,l])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontSize:"1.75rem",fontWeight:800,color:"#e8eaf0",fontFamily:"JetBrains Mono,monospace",lineHeight:1}}>{n}</div>
              <div style={{fontSize:"0.72rem",color:"#4b5563",marginTop:"0.25rem",letterSpacing:"0.5px"}}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TICKER ── */}
      <div style={{
        borderTop:"1px solid #1e2230", borderBottom:"1px solid #1e2230",
        padding:"0.75rem 0", overflow:"hidden", marginBottom:"5rem",
        background:"rgba(255,255,255,0.01)",
      }}>
        <div style={{
          display:"flex", gap:"0",
          width:"max-content",
          animation:"ticker 40s linear infinite",
        }}>
          {[...PATTERN_PREVIEW,...PATTERN_PREVIEW].map((p,i)=>(
            <div key={i} style={{
              display:"flex", alignItems:"center", gap:"0.5rem",
              padding:"0 2rem", whiteSpace:"nowrap",
              borderRight:"1px solid #1e2230",
            }}>
              <div style={{width:6,height:6,borderRadius:"50%",background:p.color,flexShrink:0}}/>
              <span style={{fontSize:"0.8rem",color:"#6b7280",fontFamily:"JetBrains Mono,monospace"}}>{p.name}</span>
              <span style={{fontSize:"0.65rem",color:"#2a2d38",fontFamily:"JetBrains Mono,monospace"}}>{p.cat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── FEATURES ── */}
      <section style={{maxWidth:1100,margin:"0 auto",padding:"0 2rem 6rem"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <p style={{fontSize:"0.65rem",fontFamily:"JetBrains Mono,monospace",color:"#38bdf8",letterSpacing:"3px",textTransform:"uppercase",marginBottom:"0.875rem"}}>WHAT'S INSIDE</p>
          <h2 style={{fontSize:"clamp(1.6rem,3vw,2.4rem)",fontWeight:800,color:"#e8eaf0"}}>Everything you need,<br/>nothing you don't.</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:"1rem"}}>
          {FEATURE_CARDS.map((f,i)=>(
            <div key={i}
              onMouseEnter={()=>setHovered(i)}
              onMouseLeave={()=>setHovered(null)}
              style={{
                background:"#13151a",
                border:`1px solid ${hovered===i?"rgba(255,255,255,0.12)":"#1e2230"}`,
                borderRadius:12, padding:"1.5rem",
                transition:"all 0.2s",
                transform: hovered===i ? "translateY(-2px)" : "none",
                animation:`fadeUp 0.5s ${i*0.07}s ease both`,
              }}>
              <div style={{
                fontSize:"1.4rem", marginBottom:"0.875rem",
                color:f.color,
                display:"inline-flex",alignItems:"center",justifyContent:"center",
                width:40,height:40,
                background:`${f.color}14`,
                border:`1px solid ${f.color}30`,
                borderRadius:8,
              }}>{f.icon}</div>
              <h3 style={{fontSize:"0.95rem",fontWeight:700,color:"#e8eaf0",marginBottom:"0.5rem",fontFamily:"Inter,sans-serif"}}>{f.title}</h3>
              <p style={{fontSize:"0.84rem",color:"#6b7280",lineHeight:1.7}}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{
        maxWidth:900, margin:"0 auto", padding:"0 2rem 6rem",
      }}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <p style={{fontSize:"0.65rem",fontFamily:"JetBrains Mono,monospace",color:"#a78bfa",letterSpacing:"3px",textTransform:"uppercase",marginBottom:"0.875rem"}}>HOW TO USE IT</p>
          <h2 style={{fontSize:"clamp(1.6rem,3vw,2.2rem)",fontWeight:800,color:"#e8eaf0"}}>Three ways in.</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:"1px",background:"#1e2230",borderRadius:12,overflow:"hidden"}}>
          {[
            {
              n:"01", color:"#38bdf8",
              title:"Browse & filter",
              body:"Filter by category (Creational, Structural, Behavioral, Architectural). Search by name, problem keyword, or real-world example. Expand any card to see diagrams, code, and examples.",
            },
            {
              n:"02", color:"#a78bfa",
              title:"Use the Decision Helper",
              body:"Press the 🎯 Decide button and pick your problem statement. Get pattern recommendations mapped to your exact situation with one-click navigation to the relevant card.",
            },
            {
              n:"03", color:"#34d399",
              title:"Ask the AI",
              body:"Every pattern card has an Ask AI tab. Set up Claude (BYOK) or a local Ollama model once, then ask questions across every pattern — comparisons, code examples, tradeoff analysis.",
            },
          ].map((s,i)=>(
            <div key={i} style={{background:"#0d0f14",padding:"1.75rem"}}>
              <div style={{
                fontFamily:"JetBrains Mono,monospace",fontSize:"0.65rem",
                color:s.color,letterSpacing:"2px",marginBottom:"0.875rem",
                fontWeight:700,
              }}>{s.n}</div>
              <h3 style={{fontSize:"0.95rem",fontWeight:700,color:"#e8eaf0",marginBottom:"0.6rem"}}>{s.title}</h3>
              <p style={{fontSize:"0.83rem",color:"#6b7280",lineHeight:1.7}}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHO IS IT FOR ── */}
      <section style={{maxWidth:1100,margin:"0 auto",padding:"0 2rem 6rem"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <p style={{fontSize:"0.65rem",fontFamily:"JetBrains Mono,monospace",color:"#34d399",letterSpacing:"3px",textTransform:"uppercase",marginBottom:"0.875rem"}}>WHO BENEFITS</p>
          <h2 style={{fontSize:"clamp(1.6rem,3vw,2.2rem)",fontWeight:800,color:"#e8eaf0"}}>Built for working engineers.</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:"1rem"}}>
          {WHO_CARDS.map((w,i)=>(
            <div key={i} style={{
              background:"#13151a",
              border:`1px solid ${w.color}22`,
              borderRadius:12,padding:"1.5rem",
              animation:`fadeUp 0.5s ${i*0.1}s ease both`,
            }}>
              <div style={{
                fontSize:"0.62rem",fontFamily:"JetBrains Mono,monospace",
                color:w.color,letterSpacing:"2px",textTransform:"uppercase",
                marginBottom:"1rem",fontWeight:700,
                padding:"3px 8px",borderRadius:3,
                background:`${w.color}14`,border:`1px solid ${w.color}30`,
                display:"inline-block",
              }}>{w.role}</div>
              <ul style={{listStyle:"none",display:"flex",flexDirection:"column",gap:"0.6rem"}}>
                {w.points.map((pt,j)=>(
                  <li key={j} style={{display:"flex",gap:"0.6rem",alignItems:"flex-start",fontSize:"0.83rem",color:"#8892a4",lineHeight:1.6}}>
                    <span style={{color:w.color,flexShrink:0,marginTop:"0.15rem",fontSize:"0.65rem"}}>▸</span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI PROVIDERS ── */}
      <section style={{maxWidth:900,margin:"0 auto",padding:"0 2rem 6rem"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <p style={{fontSize:"0.65rem",fontFamily:"JetBrains Mono,monospace",color:"#fb923c",letterSpacing:"3px",textTransform:"uppercase",marginBottom:"0.875rem"}}>AI PROVIDERS</p>
          <h2 style={{fontSize:"clamp(1.6rem,3vw,2.2rem)",fontWeight:800,color:"#e8eaf0"}}>Your data, your choice.</h2>
          <p style={{fontSize:"0.9rem",color:"#6b7280",marginTop:"0.875rem",maxWidth:540,margin:"0.875rem auto 0"}}>
            No account required to use the reference tool. AI features are optional and always under your control.
          </p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:"1rem"}}>
          {[
            { label:"Claude API", color:"#38bdf8", icon:"☁",
              desc:"Bring your own Anthropic API key. Best quality responses. Key stored in session memory only — never sent to any third party, never persisted to a database.",
              note:"Requires claude.ai account" },
            { label:"Ollama — Local", color:"#34d399", icon:"⬡",
              desc:"Run a local model on your own hardware. Qwen 2.5 Coder, DeepSeek R1, or Llama 3.2. No data leaves your machine. Full privacy, works offline.",
              note:"Requires Ollama installed (~4–8 GB)" },
            { label:"No AI", color:"#6b7280", icon:"—",
              desc:"Use Pattern Atlas as a fully static reference tool. All diagrams, code examples, definitions, comparisons and decision helper work without any AI configuration.",
              note:"Always available, no setup" },
          ].map((p,i)=>(
            <div key={i} style={{
              background:"#13151a",border:`1px solid ${p.color}22`,
              borderRadius:12,padding:"1.5rem",
            }}>
              <div style={{
                width:40,height:40,borderRadius:8,marginBottom:"0.875rem",
                background:`${p.color}14`,border:`1px solid ${p.color}30`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:"1.1rem",color:p.color,
              }}>{p.icon}</div>
              <h3 style={{fontSize:"0.9rem",fontWeight:700,color:"#e8eaf0",marginBottom:"0.5rem"}}>{p.label}</h3>
              <p style={{fontSize:"0.82rem",color:"#6b7280",lineHeight:1.7,marginBottom:"0.75rem"}}>{p.desc}</p>
              <div style={{fontSize:"0.68rem",fontFamily:"JetBrains Mono,monospace",color:p.color,opacity:0.7}}>{p.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PATTERN CATEGORIES ── */}
      <section style={{maxWidth:1100,margin:"0 auto",padding:"0 2rem 6rem"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <p style={{fontSize:"0.65rem",fontFamily:"JetBrains Mono,monospace",color:"#38bdf8",letterSpacing:"3px",textTransform:"uppercase",marginBottom:"0.875rem"}}>COVERAGE</p>
          <h2 style={{fontSize:"clamp(1.6rem,3vw,2.2rem)",fontWeight:800,color:"#e8eaf0"}}>All essential patterns.</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:"1rem"}}>
          {Object.entries(CAT).map(([catName,cc])=>{
            const patterns = PATTERN_PREVIEW.filter(p=>p.cat===catName);
            return (
              <div key={catName} style={{
                background:"#13151a",border:`1px solid ${cc.border}`,
                borderRadius:12,padding:"1.25rem",
              }}>
                <div style={{display:"flex",alignItems:"center",gap:"0.5rem",marginBottom:"1rem"}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:cc.accent}}/>
                  <span style={{fontSize:"0.72rem",fontFamily:"JetBrains Mono,monospace",color:cc.accent,letterSpacing:"1.5px",textTransform:"uppercase",fontWeight:700}}>{catName}</span>
                  <span style={{fontSize:"0.7rem",color:"#4b5563",marginLeft:"auto",fontFamily:"JetBrains Mono,monospace"}}>{patterns.length}</span>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:"0.3rem"}}>
                  {patterns.map(p=>(
                    <div key={p.name} style={{fontSize:"0.8rem",color:"#8892a4",paddingLeft:"0.6rem",borderLeft:`2px solid ${cc.muted}`}}>
                      {p.name}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{
        maxWidth:700,margin:"0 auto",
        padding:"0 2rem 8rem",
        textAlign:"center",
      }}>
        <div style={{
          background:"#13151a",
          border:"1px solid #1e2230",
          borderRadius:16,padding:"3rem 2rem",
          position:"relative",overflow:"hidden",
        }}>
          {/* glow */}
          <div style={{
            position:"absolute",top:"-40%",left:"50%",transform:"translateX(-50%)",
            width:400,height:200,
            background:"radial-gradient(ellipse,rgba(56,189,248,0.08) 0%,transparent 70%)",
            pointerEvents:"none",
          }}/>
          <p style={{fontSize:"0.65rem",fontFamily:"JetBrains Mono,monospace",color:"#38bdf8",letterSpacing:"3px",textTransform:"uppercase",marginBottom:"1.25rem"}}>GET STARTED</p>
          <h2 style={{fontSize:"clamp(1.6rem,3vw,2.2rem)",fontWeight:800,color:"#e8eaf0",marginBottom:"1rem"}}>
            Open Pattern Atlas.<br/>
            <span style={{color:"#4b5563",fontWeight:600,fontSize:"0.85em"}}>No sign-up. No install. Just open.</span>
          </h2>
          <p style={{fontSize:"0.88rem",color:"#6b7280",lineHeight:1.7,marginBottom:"2rem",maxWidth:480,margin:"0 auto 2rem"}}>
            The full reference tool works immediately without any configuration.
            Set up an AI provider when you're ready — or never, if you prefer.
          </p>
          <button onClick={onEnter} style={{
            padding:"14px 40px", borderRadius:8,
            border:"1px solid rgba(56,189,248,0.5)",
            background:"rgba(56,189,248,0.12)",color:"#38bdf8",
            cursor:"pointer",fontSize:"1rem",
            fontFamily:"Inter,sans-serif",fontWeight:700,
            transition:"all 0.2s",letterSpacing:"0.01em",
          }}
            onMouseEnter={e=>{e.target.style.background="rgba(56,189,248,0.22)";e.target.style.transform="translateY(-2px)"}}
            onMouseLeave={e=>{e.target.style.background="rgba(56,189,248,0.12)";e.target.style.transform="translateY(0)"}}
          >
            Open Pattern Atlas →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop:"1px solid #1e2230",
        padding:"1.5rem 2rem",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        flexWrap:"wrap",gap:"0.75rem",
      }}>
        <div style={{display:"flex",alignItems:"center",gap:"0.75rem"}}>
          <div style={{fontSize:"0.58rem",letterSpacing:"3px",color:"#38bdf8",border:"1px solid rgba(56,189,248,0.25)",padding:"2px 8px",borderRadius:2,fontFamily:"JetBrains Mono,monospace"}}>PATTERN ATLAS</div>
          <span style={{fontSize:"0.72rem",color:"#2a2d38",fontFamily:"JetBrains Mono,monospace"}}>v1.0</span>
        </div>
        <div style={{display:"flex",gap:"1.5rem",flexWrap:"wrap"}}>
          {["21 patterns","UML diagrams","AI Q&A","No account required"].map(t=>(
            <span key={t} style={{fontSize:"0.72rem",color:"#2a2d38",fontFamily:"JetBrains Mono,monospace"}}>{t}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}
