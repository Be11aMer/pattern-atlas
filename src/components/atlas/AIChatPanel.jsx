import { useState, useRef, useCallback, useEffect } from 'react';
import { useAI } from '../../context/AIContext';
import { OLLAMA_MODELS } from '../../data/ai-models';
import { CAT, S } from '../../data/theme';

export function AIChatPanel({ pattern }) {
  const { provider, sendMessage } = useAI();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  
  const c = CAT[pattern.category];

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[messages]);

  const sys = `You are a senior software engineer expert on design patterns. The user asks about ${pattern.name} (${pattern.category}). Intent: ${pattern.what} When: ${pattern.when}. Avoid: ${pattern.whenNot} Confused with: ${(pattern.confusedWith??[]).map(x=>x.name).join(", ") || "—"} Be concise, practical. Code in markdown fences. Answer as if advising a dev team.`;

  const send = useCallback(async (text) => {
    const msg = text ?? input.trim();
    if (!msg) return;
    setInput(""); setError("");
    const msgs = [...messages, {role:"user",content:msg}];
    setMessages(msgs); setLoading(true);
    
    // Security by design: Ensure that input isn't blindly passed onto insecure storage or executed
    try {
      const reply = await sendMessage(msgs, sys);
      
      // Mitigation against Injection: we don't eval or dangerously set this HTML anywhere. We correctly split and map it over React primitives.
      setMessages([...msgs, {role:"assistant",content:reply}]);
    } catch(e) { 
      setError(e.message); 
      setMessages(msgs); 
    }
    setLoading(false);
  },[input, messages, sendMessage, sys]);

  const renderMsg = (text) => text.split(/(`[\s\S]*?`)/g).map((p,i)=>{
    if(p.startsWith("\`")){ const code=p.replace(/^\`\w*\n?/,"").replace(/\`$/,"");
      return <pre key={i} style={{background:"#070809",border:`1px solid ${c.border}`,borderRadius:6,padding:"0.7rem",fontSize:"0.74rem",overflowX:"auto",margin:"0.35rem 0",fontFamily:"JetBrains Mono,monospace",color:"#c9d1d9"}}>{code}</pre>;
    }
    return <span key={i} style={{whiteSpace:"pre-wrap"}}>{p}</span>;
  });

  const pLabel = !provider||provider.type==="none" ? null
    : provider.type==="claude" ? {name:"Claude Haiku",color:"#38bdf8"}
    : {name:OLLAMA_MODELS.find(m=>m.id===provider.model)?.name??provider.model,color:c.accent};

  if (!provider||provider.type==="none") return (
    <div style={{textAlign:"center",padding:"2rem",color:"#4b5563"}}>
      <div style={{fontSize:"1.4rem",marginBottom:"0.5rem"}}>⊘</div>
      <p style={{fontSize:"0.84rem"}}>No AI provider configured.</p>
      <p style={{fontSize:"0.76rem",marginTop:"0.3rem",color:"#4b5563"}}>Use "Change AI" in the header to set up Claude or Ollama.</p>
    </div>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",minHeight:320}}>
      {pLabel&&<div style={{display:"flex",alignItems:"center",gap:"0.4rem",marginBottom:"0.65rem"}}>
        <div style={{width:6,height:6,borderRadius:"50%",background:pLabel.color,animation:"pulse 2s infinite"}}/>
        <span style={{fontSize:"0.67rem",color:pLabel.color,fontFamily:"JetBrains Mono,monospace",letterSpacing:"1px"}}>POWERED BY {pLabel.name.toUpperCase()}</span>
      </div>}
      
      {messages.length===0&&<div style={{display:"flex",flexWrap:"wrap",gap:"0.35rem",marginBottom:"0.65rem"}}>
        {pattern.starterQuestions.map((q,i)=>(
          <button key={i} onClick={()=>send(q)} style={{fontSize:"0.73rem",padding:"4px 9px",borderRadius:5,border:`1px solid ${c.border}`,background:c.bg,color:c.accent,cursor:"pointer",fontFamily:"Inter,sans-serif",transition:"all 0.15s"}}>{q}</button>
        ))}
      </div>}
      
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:"0.55rem",marginBottom:"0.65rem",maxHeight:250,paddingRight:2}}>
        {messages.map((m,i)=>(
          <div key={i} style={{display:"flex",gap:"0.45rem",alignItems:"flex-start"}}>
            <div style={{flexShrink:0,width:20,height:20,borderRadius:"50%",background:m.role==="user"?"rgba(255,255,255,0.06)":`${c.accent}20`,border:`1px solid ${m.role==="user"?"#1e2230":c.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.58rem",color:m.role==="user"?"#6b7280":c.accent,fontFamily:"JetBrains Mono,monospace",marginTop:2}}>{m.role==="user"?"U":"AI"}</div>
            <div style={{background:m.role==="user"?"#1a1c24":"#0f1117",border:`1px solid ${m.role==="user"?"#1e2230":c.border}`,borderRadius:7,padding:"0.5rem 0.7rem",fontSize:"0.81rem",color:"#b0b8cc",lineHeight:1.65,flex:1}}>{renderMsg(m.content)}</div>
          </div>
        ))}
        {loading&&<div style={{display:"flex",gap:"0.45rem",alignItems:"center"}}>
          <div style={{width:20,height:20,borderRadius:"50%",background:`${c.accent}20`,border:`1px solid ${c.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.58rem",color:c.accent}}>AI</div>
          <div style={{background:"#0f1117",border:`1px solid ${c.border}`,borderRadius:7,padding:"0.5rem 0.7rem",fontSize:"0.81rem",color:"#6b7280"}}><span style={{animation:"pulse 1s infinite"}}>Thinking...</span></div>
        </div>}
        {error&&<p style={{fontSize:"0.76rem",color:"#fb7185",paddingLeft:"0.4rem"}}>Error: {error}</p>}
        <div ref={bottomRef}/>
      </div>
      
      <div style={{display:"flex",gap:"0.45rem"}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()} placeholder="Ask anything about this pattern..." style={{flex:1,background:"#0d0f14",border:`1px solid ${c.border}`,borderRadius:6,padding:"0.48rem 0.7rem",fontSize:"0.81rem",color:"#e8eaf0",outline:"none",fontFamily:"Inter,sans-serif"}}/>
        <button onClick={()=>send()} disabled={loading||!input.trim()} style={{...S.pb,borderColor:c.border,background:c.bg,color:c.accent,opacity:loading||!input.trim()?0.4:1,flexShrink:0}}>Send</button>
      </div>
    </div>
  );
}
