import { useState } from 'react';
import { useAI } from '../../context/AIContext';
import { OLLAMA_MODELS } from '../../data/ai-models';
import { S } from '../../data/theme';
import { OllamaWizard } from './OllamaWizard';

export function SetupScreen({ onDone }) {
  const { setProvider } = useAI();
  const [mode, setMode] = useState(null);
  const [selModel, setSelModel] = useState("qwen2.5-coder:7b");
  const [inWizard, setInWizard] = useState(false);
  const [key, setKey] = useState("");
  const [keyErr, setKeyErr] = useState("");
  const [keyBusy, setKeyBusy] = useState(false);

  const verifyKey = async () => {
    if (!key.trim()) { setKeyErr("Enter an API key"); return; }
    setKeyBusy(true); setKeyErr("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":key.trim(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:10,messages:[{role:"user",content:"Hi"}]})});
      if (!res.ok){const e=await res.json().catch(()=>({}));throw new Error(e?.error?.message??`Error ${res.status}`);}
      setProvider({type:"claude",apiKey:key.trim()});
      onDone();
    } catch(e){setKeyErr(e.message);}
    setKeyBusy(false);
  };

  if (inWizard) return (
    <div style={S.so}>
      <div style={S.sc}>
        <div style={S.sb}>LOCAL MODEL SETUP</div>
        <h2 style={S.st}>Ollama Wizard</h2>
        <OllamaWizard model={selModel} onDone={onDone} onBack={()=>setInWizard(false)}/>
      </div>
    </div>
  );

  return (
    <div style={S.so}>
      <div style={S.sc}>
        <div style={S.sb}>AI PROVIDER</div>
        <h1 style={S.st}>Pattern Atlas</h1>
        <p style={{color:"#6b7280",marginBottom:"1.75rem",fontSize:"0.88rem",lineHeight:1.6}}>Choose how to power AI Q&A inside each pattern card. Key stays in session memory only.</p>
        <div style={{display:"flex",flexDirection:"column",gap:"0.65rem",width:"100%"}}>

          {/* Claude */}
          <div onClick={()=>setMode(mode==="claude"?null:"claude")} style={{...S.oc,border:`1px solid ${mode==="claude"?"rgba(56,189,248,0.5)":"rgba(255,255,255,0.08)"}`,background:mode==="claude"?"rgba(56,189,248,0.05)":"#13151a"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.7rem"}}>
              <div style={{width:34,height:34,borderRadius:7,background:"rgba(56,189,248,0.1)",border:"1px solid rgba(56,189,248,0.25)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",flexShrink:0}}>☁</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,color:"#e8eaf0",fontFamily:"Inter,sans-serif",fontSize:"0.9rem"}}>Claude API</div>
                <div style={{fontSize:"0.76rem",color:"#6b7280"}}>Best quality · Requires Anthropic API key</div>
              </div>
              <div style={{width:16,height:16,borderRadius:"50%",border:`2px solid ${mode==="claude"?"#38bdf8":"#4b5563"}`,background:mode==="claude"?"#38bdf8":"transparent",flexShrink:0}}/>
            </div>
            {mode==="claude"&&<div style={{marginTop:"0.875rem",paddingTop:"0.875rem",borderTop:"1px solid rgba(255,255,255,0.06)"}} onClick={e=>e.stopPropagation()}>
              <div style={{display:"flex",gap:"0.4rem"}}>
                <input type="password" value={key} onChange={e=>setKey(e.target.value)} onKeyDown={e=>e.key==="Enter"&&verifyKey()} placeholder="sk-ant-api03-…" style={{flex:1,background:"#0d0f14",border:"1px solid rgba(56,189,248,0.25)",borderRadius:6,padding:"0.45rem 0.7rem",color:"#e8eaf0",fontSize:"0.8rem",outline:"none",fontFamily:"JetBrains Mono,monospace"}}/>
                <button onClick={verifyKey} disabled={keyBusy} style={{...S.pb,flexShrink:0,opacity:keyBusy?0.6:1}}>{keyBusy?"…":"Verify"}</button>
              </div>
              {keyErr&&<p style={{fontSize:"0.76rem",color:"#fb7185",marginTop:"0.35rem"}}>{keyErr}</p>}
            </div>}
          </div>

          {/* Ollama */}
          <div style={{...S.oc,border:`1px solid ${mode==="ollama"?"rgba(52,211,153,0.5)":"rgba(255,255,255,0.08)"}`,background:mode==="ollama"?"rgba(52,211,153,0.04)":"#13151a",cursor:"default"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.7rem",cursor:"pointer"}} onClick={()=>setMode(mode==="ollama"?null:"ollama")}>
              <div style={{width:34,height:34,borderRadius:7,background:"rgba(52,211,153,0.1)",border:"1px solid rgba(52,211,153,0.25)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",flexShrink:0}}>⬡</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,color:"#e8eaf0",fontFamily:"Inter,sans-serif",fontSize:"0.9rem"}}>Ollama — Local Model</div>
                <div style={{fontSize:"0.76rem",color:"#6b7280"}}>No API key · Full privacy · 4–8 GB RAM</div>
              </div>
              <div style={{width:16,height:16,borderRadius:"50%",border:`2px solid ${mode==="ollama"?"#34d399":"#4b5563"}`,background:mode==="ollama"?"#34d399":"transparent",flexShrink:0}}/>
            </div>
            {mode==="ollama"&&<div style={{marginTop:"0.875rem",paddingTop:"0.875rem",borderTop:"1px solid rgba(255,255,255,0.06)"}} onClick={e=>e.stopPropagation()}>
              <div style={{display:"flex",flexDirection:"column",gap:"0.45rem",marginBottom:"0.75rem"}}>
                {OLLAMA_MODELS.map(m=>(
                  <div key={m.id} onClick={()=>setSelModel(m.id)} style={{padding:"0.65rem 0.75rem",borderRadius:7,cursor:"pointer",border:`1px solid ${selModel===m.id?`${m.tagColor}55`:"rgba(255,255,255,0.06)"}`,background:selModel===m.id?`${m.tagColor}0d`:"rgba(255,255,255,0.02)"}}>
                    <div style={{display:"flex",alignItems:"center",gap:"0.4rem",marginBottom:"0.2rem"}}>
                      <span style={{fontWeight:700,fontSize:"0.83rem",color:"#e8eaf0",fontFamily:"Inter,sans-serif"}}>{m.name}</span>
                      <span style={{fontSize:"0.6rem",padding:"1px 5px",borderRadius:3,background:`${m.tagColor}22`,border:`1px solid ${m.tagColor}44`,color:m.tagColor,fontFamily:"JetBrains Mono,monospace"}}>{m.tag}</span>
                      <span style={{fontSize:"0.7rem",color:"#6b7280",marginLeft:"auto",fontFamily:"JetBrains Mono,monospace"}}>{m.size}</span>
                    </div>
                    <p style={{fontSize:"0.76rem",color:"#6b7280",lineHeight:1.45}}>{m.desc}</p>
                  </div>
                ))}
              </div>
              <button onClick={()=>setInWizard(true)} style={{...S.pb,width:"100%",justifyContent:"center",background:"rgba(52,211,153,0.1)",borderColor:"rgba(52,211,153,0.4)",color:"#34d399"}}>Open setup wizard →</button>
            </div>}
          </div>

          {/* Skip */}
          <div onClick={()=>{setProvider({type:"none"});onDone();}} style={{...S.oc,border:"1px solid rgba(255,255,255,0.05)",background:"transparent",padding:"0.75rem 0.9rem"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.7rem"}}>
              <div style={{width:34,height:34,borderRadius:7,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.9rem",color:"#4b5563",flexShrink:0}}>—</div>
              <div><div style={{fontWeight:600,color:"#6b7280",fontFamily:"Inter,sans-serif",fontSize:"0.88rem"}}>Skip for now</div>
              <div style={{fontSize:"0.75rem",color:"#4b5563"}}>Static reference · AI chat disabled</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
