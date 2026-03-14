import { useState, useEffect } from 'react';
import { CAT, TABS } from '../../data/theme';
import { ClassDiagrams } from '../diagrams/ClassDiagrams';
import { SequenceDiagrams } from '../diagrams/SequenceDiagrams';
import { CodeBlock } from '../ui/CodeBlock';
import { AIChatPanel } from './AIChatPanel';

export function PatternCard({ pattern: p, compareMode, selectedForCompare, onToggleCompare }) {
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState(0);
  const c = CAT[p.category];

  useEffect(() => {
    // Security/Usability improvement: limit keyboard shortcut scope to only when card is expanded AND active
    if (!expanded) return;
    const handleKey = (e) => {
      // Don't intercept if user is typing in an input (like the chat)
      if (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA") return;
      if (e.key >= '1' && e.key <= '5') setTab(parseInt(e.key) - 1);
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [expanded]);

  const toggle = () => setExpanded(!expanded);

  return (
    <div style={{background:"#13151a",borderRadius:12,border:`1px solid ${selectedForCompare?"#a78bfa":expanded?c.accent:"#1e2230"}`,overflow:"hidden",transition:"all 0.2s",boxShadow:expanded?`0 0 20px ${c.bg}`:"none"}}>
      <div onClick={compareMode ? ()=>onToggleCompare(p.id) : toggle} style={{padding:"1.25rem 1.5rem",cursor:"pointer",display:"flex",alignItems:"center",background:expanded||selectedForCompare?c.bg:"transparent", transition:"all 0.15s"}}>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:"0.75rem",marginBottom:"0.25rem"}}>
            <h3 style={{fontSize:"1.3rem",fontWeight:800,color:"#e8eaf0",fontFamily:"Inter,sans-serif",margin:0}}>{p.name}</h3>
            <span style={{fontSize:"0.65rem",padding:"2px 8px",borderRadius:4,background:c.bg,border:`1px solid ${c.border}`,color:c.accent,fontFamily:"JetBrains Mono,monospace",textTransform:"uppercase",letterSpacing:"1px"}}>{p.category}</span>
          </div>
          <p style={{fontSize:"0.85rem",color:"#b0b8cc",margin:0,lineHeight:1.5}}>{p.oneliner}</p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"0.75rem"}}>
          {compareMode ? (
            <div style={{width:22,height:22,borderRadius:"50%",border:`1px solid ${selectedForCompare?"#a78bfa":"#4b5563"}`,background:selectedForCompare?"rgba(167,139,250,0.2)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",color:"#a78bfa",fontSize:"0.8rem"}}>
              {selectedForCompare && "✓"}
            </div>
          ) : (
            <div style={{width:24,height:24,borderRadius:"50%",background:"rgba(255,255,255,0.05)",display:"flex",alignItems:"center",justifyContent:"center",color:"#6b7280"}}>{expanded?"−":"+"}</div>
          )}
        </div>
      </div>

      {expanded && !compareMode && (
        <div style={{borderTop:`1px solid ${c.border}`,padding:"1.5rem"}}>
          <div style={{display:"flex",gap:"1.5rem",borderBottom:"1px solid #1e2230",marginBottom:"1.5rem",overflowX:"auto"}} className="hide-scroll">
            {TABS.map((t,i)=>(
              <div key={t} onClick={()=>setTab(i)} style={{padding:"0 0 0.75rem 0",fontSize:"0.83rem",fontWeight:600,fontFamily:"Inter,sans-serif",color:tab===i?c.accent:"#6b7280",borderBottom:tab===i?`2px solid ${c.accent}`:"2px solid transparent",cursor:"pointer",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:"0.4rem"}}>
                {t} <span style={{fontSize:"0.6rem",padding:"1px 5px",borderRadius:3,background:"rgba(255,255,255,0.05)",color:"#4b5563",fontFamily:"JetBrains Mono,monospace"}}>{i+1}</span>
              </div>
            ))}
          </div>

          <div style={{minHeight:320}}>
            {tab===0 && <div style={{display:"flex",flexDirection:"column",gap:"1.75rem"}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"2rem"}}>
                <div>
                  <h4 style={{fontSize:"0.75rem",color:c.accent,fontFamily:"JetBrains Mono,monospace",marginBottom:"0.5rem",textTransform:"uppercase",letterSpacing:"1px"}}>What it is</h4>
                  <p style={{fontSize:"0.88rem",color:"#e8eaf0",lineHeight:1.6,margin:0}}>{p.what}</p>
                </div>
                <div>
                  <h4 style={{fontSize:"0.75rem",color:c.accent,fontFamily:"JetBrains Mono,monospace",marginBottom:"0.5rem",textTransform:"uppercase",letterSpacing:"1px"}}>Why use it</h4>
                  <p style={{fontSize:"0.88rem",color:"#b0b8cc",lineHeight:1.6,margin:0}}>{p.why}</p>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"2rem",padding:"1rem",background:"rgba(255,255,255,0.02)",borderRadius:8,border:"1px solid rgba(255,255,255,0.05)"}}>
                <div>
                  <h4 style={{fontSize:"0.75rem",color:"#34d399",fontFamily:"JetBrains Mono,monospace",marginBottom:"0.5rem"}}>WHEN TO USE (✓)</h4>
                  <p style={{fontSize:"0.84rem",color:"#b0b8cc",lineHeight:1.6,margin:0}}>{p.when}</p>
                </div>
                <div>
                  <h4 style={{fontSize:"0.75rem",color:"#fb7185",fontFamily:"JetBrains Mono,monospace",marginBottom:"0.5rem"}}>WHEN TO AVOID (✗)</h4>
                  <p style={{fontSize:"0.84rem",color:"#b0b8cc",lineHeight:1.6,margin:0}}>{p.whenNot}</p>
                </div>
              </div>
              <div>
                <h4 style={{fontSize:"0.75rem",color:c.accent,fontFamily:"JetBrains Mono,monospace",marginBottom:"0.5rem",textTransform:"uppercase",letterSpacing:"1px"}}>Tradeoffs</h4>
                <div style={{display:"flex",flexDirection:"column",gap:"0.3rem"}}>
                  {p.tradeoffs.map((t,i)=><div key={i} style={{fontSize:"0.84rem",color:t.startsWith("✓")?"#34d399":t.startsWith("✗")?"#fb7185":"#b0b8cc",display:"flex",alignItems:"flex-start",gap:"0.5rem"}}><span style={{marginTop:2}}>{t.charAt(0)}</span><span style={{color:"#b0b8cc"}}>{t.slice(1)}</span></div>)}
                </div>
              </div>
            </div>}

            {tab===1 && <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem 0",background:"#070809",borderRadius:8,border:"1px solid rgba(255,255,255,0.05)"}}>
              {ClassDiagrams[p.id]?ClassDiagrams[p.id](c.accent):<div style={{color:"#4b5563",fontSize:"0.85rem",fontFamily:"JetBrains Mono,monospace"}}>No diagram available.</div>}
              {SequenceDiagrams[p.id] && <div style={{marginTop:"3rem",width:"100%",display:"flex",flexDirection:"column",alignItems:"center"}}>
                <div style={{fontSize:"0.65rem",color:"#6b7280",fontFamily:"JetBrains Mono,monospace",letterSpacing:"2px",marginBottom:"2rem",textTransform:"uppercase"}}>Sequence</div>
                {SequenceDiagrams[p.id](c.accent)}
              </div>}
            </div>}

            {tab===2 && <CodeBlock code={p.code} color={c.accent}/>}

            {tab===3 && <div style={{display:"flex",flexDirection:"column",gap:"1.5rem"}}>
              <div>
                <h4 style={{fontSize:"0.75rem",color:c.accent,fontFamily:"JetBrains Mono,monospace",marginBottom:"0.65rem",textTransform:"uppercase",letterSpacing:"1px"}}>Real World Examples</h4>
                <div style={{display:"flex",flexWrap:"wrap",gap:"0.5rem"}}>
                  {p.realWorld.map((ex,i)=><div key={i} style={{fontSize:"0.8rem",padding:"0.35rem 0.75rem",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:5,color:"#e8eaf0"}}>{ex}</div>)}
                </div>
              </div>
              {p.confusedWith && p.confusedWith.length>0 && <div>
                <h4 style={{fontSize:"0.75rem",color:"#fb923c",fontFamily:"JetBrains Mono,monospace",marginBottom:"0.65rem",textTransform:"uppercase",letterSpacing:"1px"}}>Often Confused With</h4>
                {p.confusedWith.map((cw,i)=>(
                  <div key={i} style={{fontSize:"0.84rem",padding:"0.75rem",background:"rgba(251,146,60,0.05)",border:"1px solid rgba(251,146,60,0.2)",borderRadius:6,color:"#b0b8cc",marginBottom:"0.5rem"}}>
                    <span style={{color:"#fb923c",fontWeight:700,marginRight:"0.5rem",fontFamily:"Inter,sans-serif"}}>{cw.name}:</span> {cw.why}
                  </div>
                ))}
              </div>}
            </div>}

            {tab===4 && <AIChatPanel pattern={p}/>}
          </div>
        </div>
      )}
    </div>
  );
}
