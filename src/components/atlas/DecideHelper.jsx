import { PATTERNS } from '../../data/patterns';
import { PROBLEMS } from '../../data/problems';
import { S } from '../../data/theme';

export function DecideHelper({ onSelect }) {
  return (
    <div style={{background:"#13151a",borderRadius:12,border:"1px solid #1e2230",padding:"1.5rem",marginBottom:"2rem"}}>
      <h3 style={{fontSize:"1.1rem",fontWeight:800,color:"#e8eaf0",fontFamily:"Inter,sans-serif",marginBottom:"1rem"}}>What problem are you trying to solve?</h3>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))",gap:"0.75rem"}}>
        {PROBLEMS.map((pr,i)=>(
          <div key={i} style={{background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:8,padding:"0.875rem"}}>
            <div style={{fontSize:"0.83rem",color:"#e8eaf0",marginBottom:"0.65rem",lineHeight:1.4}}>{pr.label}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"0.4rem"}}>
              {pr.patterns.map(pid=>{
                const p = PATTERNS.find(x=>x.id===pid);
                if (!p) return null;
                return <button key={pid} onClick={()=>onSelect(pid)} style={{...S.pb,padding:"0.25rem 0.5rem",fontSize:"0.7rem",background:"rgba(255,255,255,0.05)",borderColor:"rgba(255,255,255,0.1)",color:"#b0b8cc"}}>{p.name}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
