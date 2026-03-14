import { PATTERNS } from '../../data/patterns';
import { CAT } from '../../data/theme';

export function CompareView({ ids, onClose }) {
  const a = PATTERNS.find(x=>x.id===ids[0]);
  const b = PATTERNS.find(x=>x.id===ids[1]);
  if(!a||!b) return null;
  const ca=CAT[a.category]; const cb=CAT[b.category];

  const fields = [
    ["Intent", p=>p.what],
    ["Why use it", p=>p.why],
    ["When to use", p=>p.when],
    ["When NOT to use", p=>p.whenNot],
    ["Participants", p=>p.participants?.join(", ")||"—"],
  ];

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(11,12,16,0.9)",backdropFilter:"blur(10px)",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}>
      <div style={{background:"#0f1117",border:"1px solid #1e2230",borderRadius:12,width:"100%",maxWidth:900,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",alignItems:"center",padding:"1.25rem 1.5rem",borderBottom:"1px solid #1e2230",position:"sticky",top:0,background:"#0f1117",zIndex:1}}>
          <h2 style={{flex:1,fontSize:"1rem",fontWeight:700,fontFamily:"Inter,sans-serif",color:"#e8eaf0"}}>Pattern Comparison</h2>
          <button onClick={onClose} style={{background:"none",border:"1px solid #1e2230",borderRadius:5,color:"#6b7280",cursor:"pointer",padding:"3px 10px",fontFamily:"Inter,sans-serif",fontSize:"0.8rem"}}>✕ Close</button>
        </div>
        {/* Header row */}
        <div style={{display:"grid",gridTemplateColumns:"160px 1fr 1fr",borderBottom:"1px solid #1e2230"}}>
          <div style={{padding:"1rem",borderRight:"1px solid #1e2230"}}/>
          {[a,b].map((p,i)=>{
            const cp = i===0?ca:cb;
            return <div key={p.id} style={{padding:"1rem 1.25rem",borderRight:i===0?"1px solid #1e2230":0}}>
              <div style={{fontWeight:800,fontSize:"1rem",color:"#e8eaf0",fontFamily:"Inter,sans-serif"}}>{p.name}</div>
              <span style={{fontSize:"0.6rem",padding:"2px 7px",borderRadius:3,background:cp.muted,color:cp.accent,fontFamily:"JetBrains Mono,monospace",letterSpacing:"1.5px",textTransform:"uppercase",marginTop:"0.3rem",display:"inline-block"}}>{p.category}</span>
              <p style={{fontSize:"0.78rem",color:"#6b7280",marginTop:"0.3rem"}}>{p.oneliner}</p>
            </div>;
          })}
        </div>
        {/* Rows */}
        {fields.map(([label,fn])=>(
          <div key={label} style={{display:"grid",gridTemplateColumns:"160px 1fr 1fr",borderBottom:"1px solid #1e2230"}}>
            <div style={{padding:"0.875rem 1rem",borderRight:"1px solid #1e2230",display:"flex",alignItems:"flex-start"}}>
              <span style={{fontSize:"0.6rem",fontFamily:"JetBrains Mono,monospace",color:"#4b5563",letterSpacing:"1.5px",textTransform:"uppercase",fontWeight:700,paddingTop:"2px"}}>{label}</span>
            </div>
            {[a,b].map((p,i)=>(
              <div key={p.id} style={{padding:"0.875rem 1.25rem",borderRight:i===0?"1px solid #1e2230":0,fontSize:"0.81rem",color:"#b0b8cc",lineHeight:1.65,whiteSpace:"pre-line"}}>{fn(p)}</div>
            ))}
          </div>
        ))}
        {/* Tradeoffs */}
        <div style={{display:"grid",gridTemplateColumns:"160px 1fr 1fr",borderBottom:"1px solid #1e2230"}}>
          <div style={{padding:"0.875rem 1rem",borderRight:"1px solid #1e2230"}}>
            <span style={{fontSize:"0.6rem",fontFamily:"JetBrains Mono,monospace",color:"#4b5563",letterSpacing:"1.5px",textTransform:"uppercase",fontWeight:700}}>TRADEOFFS</span>
          </div>
          {[a,b].map((p,i)=>(
            <div key={p.id} style={{padding:"0.875rem 1.25rem",borderRight:i===0?"1px solid #1e2230":0,display:"flex",flexDirection:"column",gap:"0.3rem"}}>
              {p.tradeoffs.map((t,j)=>(
                <span key={j} style={{fontSize:"0.77rem",padding:"2px 7px",borderRadius:4,background:t.startsWith("✓")?"rgba(52,211,153,0.07)":"rgba(251,113,133,0.07)",border:`1px solid ${t.startsWith("✓")?"rgba(52,211,153,0.2)":"rgba(251,113,133,0.2)"}`,color:t.startsWith("✓")?"#34d399":"#fb7185",display:"inline-block"}}>{t}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
