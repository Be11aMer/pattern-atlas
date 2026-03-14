import { useState, useRef, useEffect, useMemo } from 'react';
import { useAI } from '../../context/AIContext';
import { PATTERNS } from '../../data/patterns';
import { CAT } from '../../data/theme';
import { OLLAMA_MODELS } from '../../data/ai-models';
import { SetupScreen } from '../setup/SetupScreen';
import { DecideHelper } from './DecideHelper';
import { PatternCard } from './PatternCard';
import { CompareView } from './CompareView';
import { S } from '../../data/theme';

const CATS = ["All", "Creational", "Structural", "Behavioral", "Architectural"];

export function PatternAtlas({ onBackToLanding }) {
  const { provider } = useAI();
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const [showSetup, setShowSetup] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showDecide, setShowDecide] = useState(false);
  const [highlightId, setHighlightId] = useState(null);
  const searchRef = useRef(null);
  const cardRefs = useRef({});

  // keyboard shortcut: / = focus search
  useEffect(()=>{
    const h = (e) => {
      if (e.key==="/" && e.target.tagName!=="INPUT") { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", h);
    return ()=>window.removeEventListener("keydown", h);
  },[]);

  const handleSelectPattern = (id) => {
    setCat("All"); setSearch("");
    setHighlightId(id);
    setTimeout(()=>{
      cardRefs.current[id]?.scrollIntoView({behavior:"smooth",block:"center"});
      setHighlightId(null);
    }, 100);
  };

  const toggleCompare = (id) => {
    setCompareIds(prev => prev.includes(id) ? prev.filter(x=>x!==id) : prev.length>=2 ? [prev[1],id] : [...prev,id]);
  };

  const filtered = useMemo(()=>PATTERNS.filter(p=>{
    const mc = cat==="All" || p.category===cat;
    const q = search.toLowerCase();
    const ms = !q || [p.name,p.oneliner,p.what,p.when,...p.realWorld].some(s=>s.toLowerCase().includes(q));
    return mc && ms;
  }),[cat, search]);

  const provStatus = !provider||provider.type==="none"
    ? {label:"No AI",color:"#4b5563",dot:"#4b5563"}
    : provider.type==="claude"
    ? {label:"Claude",color:"#38bdf8",dot:"#38bdf8"}
    : {label:OLLAMA_MODELS.find(m=>m.id===provider.model)?.name??provider.model,color:"#34d399",dot:"#34d399"};

  if (showSetup) return <SetupScreen onDone={()=>setShowSetup(false)}/>;

  return (
    <div style={{minHeight:"100vh",background:"#0b0c10",color:"#e8eaf0",fontFamily:"Inter,sans-serif",backgroundImage:"radial-gradient(ellipse at 20% 0%,rgba(56,189,248,0.04) 0%,transparent 50%),radial-gradient(ellipse at 80% 100%,rgba(52,211,153,0.04) 0%,transparent 50%)"}}>
      {/* HEADER */}
      <header style={{padding:"1.25rem 1.5rem",borderBottom:"1px solid #1e2230",display:"flex",alignItems:"center",gap:"1.25rem",flexWrap:"wrap",position:"sticky",top:0,background:"rgba(11,12,16,0.96)",backdropFilter:"blur(8px)",zIndex:10}}>
        <div style={{display:"flex",alignItems:"center",gap:"0.75rem",flex:1,minWidth:180}}>
          <div style={{fontSize:"0.58rem",letterSpacing:"3px",color:"#38bdf8",border:"1px solid rgba(56,189,248,0.25)",padding:"2px 8px",borderRadius:2,fontFamily:"JetBrains Mono,monospace",whiteSpace:"nowrap"}}>PATTERN ATLAS</div>
          {onBackToLanding && (
            <button onClick={onBackToLanding} style={{background:"none",border:"none",color:"#4b5563",cursor:"pointer",fontSize:"0.72rem",fontFamily:"JetBrains Mono,monospace",padding:"0 4px",transition:"color 0.15s"}}
              onMouseEnter={e=>e.target.style.color="#6b7280"} onMouseLeave={e=>e.target.style.color="#4b5563"}>
              ← about
            </button>
          )}
          <span style={{color:"#1e2230",fontSize:"0.7rem"}}>v2</span>
        </div>

        {/* Category pills */}
        <div style={{display:"flex",gap:"0.3rem",flexWrap:"wrap"}}>
          {CATS.map(c=>{
            const cc = c==="All"?{accent:"#e8eaf0",bg:"rgba(255,255,255,0.06)",border:"rgba(255,255,255,0.15)"}:CAT[c];
            const active = cat===c;
            return <button key={c} onClick={()=>setCat(c)} style={{padding:"3px 10px",borderRadius:5,border:`1px solid ${active?cc.border:"rgba(255,255,255,0.07)"}`,background:active?cc.bg:"transparent",color:active?cc.accent:"#6b7280",cursor:"pointer",fontSize:"0.76rem",fontFamily:"Inter,sans-serif",fontWeight:active?700:400,transition:"all 0.15s"}}>{c}</button>;
          })}
        </div>

        {/* Tools */}
        <div style={{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"}}>
          <button onClick={()=>setShowDecide(s=>!s)} style={{padding:"3px 10px",borderRadius:5,border:`1px solid ${showDecide?"rgba(251,146,60,0.5)":"rgba(255,255,255,0.08)"}`,background:showDecide?"rgba(251,146,60,0.1)":"transparent",color:showDecide?"#fb923c":"#6b7280",cursor:"pointer",fontSize:"0.74rem",fontFamily:"Inter,sans-serif",fontWeight:600}}>🎯 Decide</button>
          <button onClick={()=>{setCompareMode(s=>!s);setCompareIds([]);}} style={{padding:"3px 10px",borderRadius:5,border:`1px solid ${compareMode?"rgba(167,139,250,0.5)":"rgba(255,255,255,0.08)"}`,background:compareMode?"rgba(167,139,250,0.1)":"transparent",color:compareMode?"#a78bfa":"#6b7280",cursor:"pointer",fontSize:"0.74rem",fontFamily:"Inter,sans-serif",fontWeight:600}}>
            {compareMode?`Compare (${compareIds.length}/2)`:"⇄ Compare"}
          </button>
          {compareMode&&compareIds.length===2&&<button onClick={()=>setShowCompare(true)} style={{...S.pb,fontSize:"0.74rem",padding:"3px 10px",background:"rgba(167,139,250,0.12)",borderColor:"rgba(167,139,250,0.4)",color:"#a78bfa"}}>View →</button>}
          <div style={{width:1,height:20,background:"#1e2230"}}/>
          <div style={{display:"flex",alignItems:"center",gap:"0.35rem"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:provStatus.dot,animation:provStatus.dot!=="#4b5563"?"pulse 2.5s infinite":"none"}}/>
            <span style={{fontSize:"0.68rem",color:provStatus.color,fontFamily:"JetBrains Mono,monospace"}}>{provStatus.label}</span>
          </div>
          <button onClick={()=>setShowSetup(true)} style={{...S.pb,fontSize:"0.72rem",padding:"3px 10px"}}>
            {!provider||provider.type==="none"?"Setup AI →":"Change AI"}
          </button>
        </div>
      </header>

      <div style={{display:"flex",maxWidth:1300,margin:"0 auto",padding:"0 1rem"}}>
        {/* SIDEBAR */}
        <aside style={{width:165,flexShrink:0,padding:"1.25rem 0.75rem 1.25rem 0",position:"sticky",top:68,height:"calc(100vh - 68px)",overflowY:"auto"}}>
          <p style={{fontSize:"0.58rem",color:"#4b5563",letterSpacing:"2px",textTransform:"uppercase",fontFamily:"JetBrains Mono,monospace",marginBottom:"0.55rem",paddingLeft:2}}>CATEGORIES</p>
          {Object.entries(CAT).map(([c,cc])=>(
            <div key={c} onClick={()=>setCat(cat===c?"All":c)} style={{display:"flex",alignItems:"center",gap:"0.45rem",marginBottom:"0.4rem",padding:"0.28rem 0.5rem",borderRadius:5,cursor:"pointer",background:cat===c?cc.bg:"transparent",border:cat===c?`1px solid ${cc.border}`:"1px solid transparent",transition:"all 0.15s"}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:cc.accent,flexShrink:0}}/>
              <span style={{fontSize:"0.74rem",color:cat===c?cc.accent:"#6b7280",fontWeight:cat===c?700:400,flex:1}}>{c}</span>
              <span style={{fontSize:"0.62rem",color:"#4b5563",fontFamily:"JetBrains Mono,monospace"}}>{PATTERNS.filter(p=>p.category===c).length}</span>
            </div>
          ))}
          <div style={{marginTop:"1.25rem",paddingTop:"0.875rem",borderTop:"1px solid #1e2230",paddingLeft:2}}>
            <div style={{fontSize:"1.5rem",fontWeight:800,color:"#e8eaf0",fontFamily:"JetBrains Mono,monospace"}}>{PATTERNS.length}</div>
            <div style={{fontSize:"0.67rem",color:"#4b5563"}}>patterns total</div>
          </div>
          <div style={{marginTop:"1rem",paddingTop:"0.875rem",borderTop:"1px solid #1e2230",paddingLeft:2}}>
            <p style={{fontSize:"0.58rem",color:"#4b5563",letterSpacing:"2px",textTransform:"uppercase",fontFamily:"JetBrains Mono,monospace",marginBottom:"0.4rem"}}>SHORTCUTS</p>
            <p style={{fontSize:"0.68rem",color:"#4b5563",lineHeight:1.8}}>
              <code style={{fontFamily:"JetBrains Mono,monospace",background:"rgba(255,255,255,0.05)",padding:"0 4px",borderRadius:3,color:"#6b7280"}}>/</code> search<br/>
              <code style={{fontFamily:"JetBrains Mono,monospace",background:"rgba(255,255,255,0.05)",padding:"0 4px",borderRadius:3,color:"#6b7280"}}>1–5</code> tabs<br/>
              <code style={{fontFamily:"JetBrains Mono,monospace",background:"rgba(255,255,255,0.05)",padding:"0 4px",borderRadius:3,color:"#6b7280"}}>Esc</code> collapse
            </p>
          </div>
        </aside>

        {/* MAIN */}
        <main style={{flex:1,padding:"1.25rem 0 2rem 1rem",minWidth:0}}>
          {/* Decide helper */}
          {showDecide&&<DecideHelper onSelectPattern={(id)=>{setShowDecide(false);handleSelectPattern(id);}}/>}

          {/* Search */}
          <div style={{position:"relative",marginBottom:"0.875rem"}}>
            <span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"#4b5563",fontSize:"0.85rem"}}>⌕</span>
            <input ref={searchRef} value={search} onChange={e=>setSearch(e.target.value)} placeholder='Search patterns, problems, examples… (press "/" to focus)' style={{width:"100%",background:"#13151a",border:"1px solid #1e2230",borderRadius:8,padding:"0.52rem 2rem 0.52rem 2rem",fontSize:"0.84rem",color:"#e8eaf0",fontFamily:"Inter,sans-serif",transition:"border-color 0.2s"}}
              onFocus={e=>e.target.style.borderColor="#38bdf8"} onBlur={e=>e.target.style.borderColor="#1e2230"}/>
            {search&&<button onClick={()=>setSearch("")} style={{position:"absolute",right:9,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"#6b7280",cursor:"pointer",fontSize:"1rem"}}>×</button>}
          </div>

          {/* Status bar */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"0.75rem"}}>
            <p style={{fontSize:"0.7rem",color:"#4b5563",fontFamily:"JetBrains Mono,monospace"}}>
              {filtered.length} pattern{filtered.length!==1?"s":""}{search?` matching "${search}"`:cat!=="All"?` in ${cat}`:""}
            </p>
            {compareMode&&<p style={{fontSize:"0.7rem",color:"#a78bfa",fontFamily:"JetBrains Mono,monospace"}}>Compare mode: select 2 patterns to compare side-by-side</p>}
          </div>

          {/* Cards */}
          {filtered.length>0
            ? <div style={{display:"flex",flexDirection:"column",gap:"0.55rem"}}>
                {filtered.map(p=>(
                  <div key={p.id} ref={el=>cardRefs.current[p.id]=el} style={{animation:highlightId===p.id?"glow 1s ease":undefined}}>
                    <PatternCard pattern={p} compareMode={compareMode} selectedForCompare={compareIds.includes(p.id)} onToggleCompare={toggleCompare}/>
                  </div>
                ))}
              </div>
            : <div style={{textAlign:"center",padding:"3rem 2rem",color:"#4b5563"}}>
                <div style={{fontSize:"1.8rem",marginBottom:"0.65rem"}}>⊘</div>
                <p style={{fontSize:"0.87rem"}}>No patterns match <strong style={{color:"#6b7280"}}>"{search}"</strong></p>
                <button onClick={()=>setSearch("")} style={{marginTop:"0.75rem",...S.gb}}>Clear</button>
              </div>
          }
        </main>
      </div>

      {showCompare&&compareIds.length===2&&<CompareView ids={compareIds} onClose={()=>setShowCompare(false)}/>}
    </div>
  );
}
