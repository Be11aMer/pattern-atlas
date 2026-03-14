import { useState } from 'react';

export function CodeBlock({ code, color="#38bdf8" }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{position:"relative",marginTop:"0.4rem"}}>
      <pre style={{
        background:"#070809",
        border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:7,
        padding:"0.7rem 2.5rem 0.7rem 0.85rem",
        fontSize:"0.79rem",
        fontFamily:"JetBrains Mono,monospace",
        color:"#c9d1d9",
        overflowX:"auto",
        margin:0,
        lineHeight:1.6
      }}>{code}</pre>
      <button 
        onClick={()=>{
          navigator.clipboard.writeText(code).then(()=>{
            setCopied(true);
            setTimeout(()=>setCopied(false),1800)
          })
        }} 
        style={{
          position:"absolute",
          top:5,
          right:5,
          background:"transparent",
          border:"1px solid rgba(255,255,255,0.1)",
          borderRadius:4,padding:"1px 6px",
          cursor:"pointer",
          fontSize:"0.63rem",
          color:copied?color:"#6b7280",
          fontFamily:"JetBrains Mono,monospace"
        }}>
        {copied?"✓":"copy"}
      </button>
    </div>
  );
}
