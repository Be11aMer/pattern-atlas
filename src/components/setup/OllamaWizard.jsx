import { useState } from 'react';
import { useAI } from '../../context/AIContext';
import { OLLAMA_MODELS } from '../../data/ai-models';
import { CAT, S } from '../../data/theme';
import { CodeBlock } from '../ui/CodeBlock';

export function OllamaWizard({ model, onDone, onBack }) {
  const { setProvider } = useAI();
  const [step, setStep] = useState(0);
  const [os, setOs] = useState("mac");
  const [verifying, setVerifying] = useState(false);
  const [status, setStatus] = useState(null);
  
  const m = OLLAMA_MODELS.find(x=>x.id===model);
  const steps=["Install","CORS","Pull model","Verify"];
  
  const installCmds={mac:"curl -fsSL https://ollama.com/install.sh | sh",linux:"curl -fsSL https://ollama.com/install.sh | sh",win:"# Download from https://ollama.com/download"};
  
  // Security Update: Recommend specific origins instead of `*` for CORS
  const corsCmds={
    mac:"launchctl setenv OLLAMA_ORIGINS \"http://localhost:5173\"\n# Restart Ollama from menu bar",
    linux:"# Add to /etc/systemd/system/ollama.service:\nEnvironment=\"OLLAMA_ORIGINS=http://localhost:5173\"\nsudo systemctl daemon-reload && sudo systemctl restart ollama",
    win:"# System Properties → Environment Variables\n# New: OLLAMA_ORIGINS = http://localhost:5173\n# Restart Ollama"
  };

  const verify = async () => {
    setVerifying(true); setStatus(null);
    try {
      const t = await fetch("http://localhost:11434/api/tags");
      if (!t.ok) throw new Error("Ollama not reachable at localhost:11434");
      const td = await t.json();
      if (!td.models?.find(x=>x.name.startsWith(model.split(":")[0])))
        throw new Error(`Model "${model}" not found — run: ${m.pullCmd}`);
      const c = await fetch("http://localhost:11434/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,stream:false,messages:[{role:"user",content:"Say: ready"}]})});
      if (!c.ok) throw new Error(`Chat error ${c.status}`);
      setStatus("ok");
      setProvider({type:"ollama",model,modelName:m.name});
    } catch(e) { setStatus(e.message); }
    setVerifying(false);
  };

  const stepContent = [
    <div>
      <p style={S.wd}>Install Ollama. It runs a local server at <code style={S.ic}>localhost:11434</code>.</p>
      <div style={S.ostg}>{["mac","linux","win"].map(o=><button key={o} onClick={()=>setOs(o)} style={{...S.osb,background:os===o?"rgba(56,189,248,0.1)":"transparent",borderColor:os===o?"rgba(56,189,248,0.4)":"rgba(255,255,255,0.1)",color:os===o?"#38bdf8":"#6b7280"}}>{o==="mac"?"macOS":o==="linux"?"Linux":"Windows"}</button>)}</div>
      <CodeBlock code={installCmds[os]}/>
    </div>,
    <div>
      <p style={S.wd}>Browsers block cross-origin requests. Set your domain before starting Ollama.</p>
      <div style={S.ostg}>{["mac","linux","win"].map(o=><button key={o} onClick={()=>setOs(o)} style={{...S.osb,background:os===o?"rgba(56,189,248,0.1)":"transparent",borderColor:os===o?"rgba(56,189,248,0.4)":"rgba(255,255,255,0.1)",color:os===o?"#38bdf8":"#6b7280"}}>{o==="mac"?"macOS":o==="linux"?"Linux":"Windows"}</button>)}</div>
      <CodeBlock code={corsCmds[os]}/>
      <div style={{marginTop:"0.75rem",background:"rgba(251,146,60,0.07)",border:"1px solid rgba(251,146,60,0.25)",borderRadius:7,padding:"0.65rem 0.85rem"}}>
        <p style={{fontSize:"0.77rem",color:"#fb923c",lineHeight:1.6}}>⚠ Security Best Practice — Only whitelist the specific port you are using (e.g., <code style={S.ic}>5173</code>).</p>
      </div>
    </div>,
    <div>
      <p style={S.wd}>Pull the model. Download is one-time, cached locally. Takes 2–10 min.</p>
      <div style={{background:CAT.Behavioral.bg,border:`1px solid ${CAT.Behavioral.border}`,borderRadius:8,padding:"0.75rem",marginBottom:"0.75rem"}}>
        <span style={{fontWeight:700,color:"#e8eaf0",fontSize:"0.88rem"}}>{m.name}</span>
        <span style={{fontSize:"0.65rem",padding:"1px 6px",borderRadius:3,background:`${m.tagColor}22`,border:`1px solid ${m.tagColor}44`,color:m.tagColor,fontFamily:"JetBrains Mono,monospace",marginLeft:"0.5rem"}}>{m.tag}</span>
        <p style={{fontSize:"0.78rem",color:"#b0b8cc",marginTop:"0.3rem"}}>{m.size} · Requires {m.ram} RAM</p>
      </div>
      <CodeBlock code={m.pullCmd}/>
    </div>,
    <div>
      <p style={S.wd}>Verify Ollama is running, model is downloaded, and CORS is active.</p>
      <button onClick={verify} disabled={verifying} style={{...S.pb,width:"100%",justifyContent:"center",marginBottom:"0.875rem",opacity:verifying?0.6:1}}>
        {verifying?"Checking connection...":"Run connection test"}
      </button>
      {status==="ok" && <div style={{background:"rgba(52,211,153,0.08)",border:"1px solid rgba(52,211,153,0.3)",borderRadius:8,padding:"0.875rem"}}>
        <p style={{color:"#34d399",fontWeight:700,marginBottom:"0.25rem"}}>✓ All checks passed</p>
        <p style={{fontSize:"0.82rem",color:"#b0b8cc"}}>Ollama running · {m.name} loaded · CORS configured. Ready.</p>
      </div>}
      {status && status!=="ok" && <div style={{background:"rgba(251,113,133,0.07)",border:"1px solid rgba(251,113,133,0.3)",borderRadius:8,padding:"0.875rem"}}>
        <p style={{color:"#fb7185",fontWeight:700,marginBottom:"0.4rem"}}>✗ Check failed</p>
        <p style={{fontSize:"0.79rem",color:"#b0b8cc",fontFamily:"JetBrains Mono,monospace",lineHeight:1.7}}>{status}</p>
      </div>}
    </div>,
  ];

  return (
    <div style={{maxWidth:540,width:"100%"}}>
      <div style={{display:"flex",alignItems:"center",marginBottom:"1.5rem"}}>
        {steps.map((s,i)=>(
          <div key={s} style={{display:"flex",alignItems:"center",flex:i<steps.length-1?1:"none"}}>
            <div onClick={()=>i<step&&setStep(i)} style={{width:26,height:26,borderRadius:"50%",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.7rem",fontFamily:"JetBrains Mono,monospace",fontWeight:700,background:i<step?"#34d399":i===step?"rgba(56,189,248,0.18)":"rgba(255,255,255,0.05)",border:i<step?"1px solid #34d399":i===step?"1px solid rgba(56,189,248,0.5)":"1px solid rgba(255,255,255,0.1)",color:i<step?"#000":i===step?"#38bdf8":"#4b5563",cursor:i<step?"pointer":"default"}}>{i<step?"✓":i+1}</div>
            {i<steps.length-1&&<div style={{flex:1,height:1,background:i<step?"#34d399":"rgba(255,255,255,0.08)",margin:"0 3px"}}/>}
          </div>
        ))}
      </div>
      <h3 style={{fontSize:"0.95rem",fontWeight:700,color:"#e8eaf0",marginBottom:"0.875rem",fontFamily:"Inter,sans-serif"}}>Step {step+1}: {steps[step]}</h3>
      <div style={{minHeight:180}}>{stepContent[step]}</div>
      <div style={{display:"flex",gap:"0.5rem",marginTop:"1.25rem"}}>
        <button onClick={step===0?onBack:()=>setStep(s=>s-1)} style={S.gb}>{step===0?"← Back":"← Prev"}</button>
        <div style={{flex:1}}/>
        {step<steps.length-1&&<button onClick={()=>setStep(s=>s+1)} style={S.pb}>Next →</button>}
        {step===steps.length-1&&status==="ok"&&<button onClick={onDone} style={{...S.pb,background:"rgba(52,211,153,0.13)",borderColor:"rgba(52,211,153,0.4)",color:"#34d399"}}>Enter Pattern Atlas →</button>}
      </div>
    </div>
  );
}
