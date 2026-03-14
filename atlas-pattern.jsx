import { useState, useRef, useEffect, useCallback, createContext, useContext, useMemo } from “react”;

// ─── THEME ────────────────────────────────────────────────────────────────────
const CAT = {
Creational:    { accent:”#38bdf8”, bg:“rgba(56,189,248,0.08)”,  border:“rgba(56,189,248,0.25)”,  muted:“rgba(56,189,248,0.12)”  },
Structural:    { accent:”#a78bfa”, bg:“rgba(167,139,250,0.08)”, border:“rgba(167,139,250,0.25)”, muted:“rgba(167,139,250,0.12)” },
Behavioral:    { accent:”#34d399”, bg:“rgba(52,211,153,0.08)”,  border:“rgba(52,211,153,0.25)”,  muted:“rgba(52,211,153,0.12)”  },
Architectural: { accent:”#fb923c”, bg:“rgba(251,146,60,0.08)”,  border:“rgba(251,146,60,0.25)”,  muted:“rgba(251,146,60,0.12)”  },
};
const TABS = [“Definition”,“Diagram”,“Code”,“Examples”,“Ask AI”];

// ─── OLLAMA MODELS ────────────────────────────────────────────────────────────
const OLLAMA_MODELS = [
{ id:“qwen2.5-coder:7b”, name:“Qwen 2.5 Coder 7B”, size:“4.7 GB”, ram:“8 GB”, tag:“RECOMMENDED”, tagColor:”#34d399”,
desc:“Best balance of code understanding and speed. Excellent at explaining patterns and generating examples.”,
strengths:[“Code explanation”,“Pattern comparison”,“TypeScript/Java examples”], pullCmd:“ollama pull qwen2.5-coder:7b” },
{ id:“deepseek-r1:8b”,   name:“DeepSeek R1 8B”,    size:“4.9 GB”, ram:“8 GB”, tag:“REASONING”,   tagColor:”#a78bfa”,
desc:“Thinking model — reasons step-by-step. Better for ‘why’ questions and architecture tradeoffs.”,
strengths:[“Architectural reasoning”,“Tradeoff analysis”,“Complex why questions”], pullCmd:“ollama pull deepseek-r1:8b” },
{ id:“llama3.2:3b”,      name:“Llama 3.2 3B”,      size:“2.0 GB”, ram:“4 GB”, tag:“LIGHTWEIGHT”,  tagColor:”#fb923c”,
desc:“Ultra-light for older hardware. Good for quick definitions and simple Q&A.”,
strengths:[“Quick definitions”,“Low RAM usage”,“Fast responses”], pullCmd:“ollama pull llama3.2:3b” },
];

// ─── AI CONTEXT ───────────────────────────────────────────────────────────────
const AICtx = createContext(null);
const useAI = () => useContext(AICtx);

function AIProvider({ children }) {
const [provider, setProviderState] = useState(() => {
try { const s = localStorage.getItem(“pa_provider”); return s ? JSON.parse(s) : null; } catch { return null; }
});

const setProvider = useCallback((p) => {
setProviderState(p);
try { if (p) localStorage.setItem(“pa_provider”, JSON.stringify(p)); else localStorage.removeItem(“pa_provider”); } catch {}
}, []);

const sendMessage = useCallback(async (messages, systemPrompt) => {
if (!provider || provider.type === “none”) throw new Error(“No AI provider configured”);
if (provider.type === “claude”) {
const res = await fetch(“https://api.anthropic.com/v1/messages”, {
method:“POST”,
headers:{ “Content-Type”:“application/json”, “x-api-key”:provider.apiKey, “anthropic-version”:“2023-06-01” },
body: JSON.stringify({ model:“claude-haiku-4-5-20251001”, max_tokens:1000, system:systemPrompt, messages }),
});
if (!res.ok) { const e = await res.json().catch(()=>({})); throw new Error(e?.error?.message ?? `Claude error ${res.status}`); }
const d = await res.json();
return d.content?.find(b=>b.type===“text”)?.text ?? “”;
}
if (provider.type === “ollama”) {
const res = await fetch(“http://localhost:11434/api/chat”, {
method:“POST”, headers:{“Content-Type”:“application/json”},
body: JSON.stringify({ model:provider.model, stream:false, messages:[{role:“system”,content:systemPrompt},…messages] }),
});
if (!res.ok) throw new Error(`Ollama error ${res.status}`);
const d = await res.json();
return d.message?.content ?? “”;
}
throw new Error(“Unknown provider”);
}, [provider]);

return <AICtx.Provider value={{ provider, setProvider, sendMessage }}>{children}</AICtx.Provider>;
}

// ─── SVG PRIMITIVES ───────────────────────────────────────────────────────────
function UMLBox({ x, y, w=140, name, stereo, fields=[], methods=[], color }) {
const lh = 17, pad = 10;
const stereoH = stereo ? 16 : 0;
const nameH = 24;
const fH = fields.length ? fields.length*lh+8 : 0;
const mH = methods.length ? methods.length*lh+8 : 0;
const h = stereoH + nameH + fH + mH;
let cy = y;
return (
<g>
<rect x={x} y={y} width={w} height={h} rx={3} fill="#0d0f14" stroke={color} strokeWidth={1.5}/>
<rect x={x} y={y} width={w} height={stereoH+nameH} rx={3} fill={color} fillOpacity={0.14}/>
{stereo && <text x={x+w/2} y={cy+12} fill={color} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono,monospace" opacity={0.75}>«{stereo}»</text>}
{(cy += stereoH+16) && null}
<text x={x+w/2} y={cy} fill={color} fontSize={10.5} textAnchor="middle" fontFamily="JetBrains Mono,monospace" fontWeight={700}>{name}</text>
{cy += 8}
{fields.length>0 && <>
<line x1={x} y1={cy} x2={x+w} y2={cy} stroke={color} strokeWidth={0.8} strokeOpacity={0.35}/>
{fields.map((f,i)=>(cy+=lh) && <text key={i} x={x+pad} y={cy-3} fill="#7a8499" fontSize={9} fontFamily="JetBrains Mono,monospace">{f}</text>)}
{(cy+=4) && null}
</>}
{methods.length>0 && <>
<line x1={x} y1={cy} x2={x+w} y2={cy} stroke={color} strokeWidth={0.8} strokeOpacity={0.35}/>
{methods.map((m,i)=>(cy+=lh) && <text key={i} x={x+pad} y={cy-3} fill="#b0b8cc" fontSize={9} fontFamily="JetBrains Mono,monospace">{m}</text>)}
</>}
</g>
);
}

function Arr({ x1,y1,x2,y2,color=”#6b7280”,dashed=false,hollow=false,label=””,labelDy=-7,triangle=false }) {
const id = useRef(`a${Math.random().toString(36).slice(2,7)}`).current;
const fill = hollow||triangle ? “none” : color;
const pts = triangle ? “0,0 10,5 0,10” : “0,0 9,4.5 0,9”;
return (
<g>
<defs><marker id={id} markerWidth={10} markerHeight={10} refX={9} refY={4.5} orient="auto">
<polygon points={pts} fill={fill} stroke={color} strokeWidth={1.2}/>
</marker></defs>
<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.4} strokeDasharray={dashed?“5,3”:“none”} markerEnd={`url(#${id})`}/>
{label && <text x={(x1+x2)/2} y={(y1+y2)/2+labelDy} fill={color} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono,monospace">{label}</text>}
</g>
);
}

// ─── UML CLASS DIAGRAMS ───────────────────────────────────────────────────────
const ClassDiagrams = {
singleton: (c) => (
<svg viewBox="0 0 300 140" width="100%" style={{maxWidth:300}}>
<UMLBox x={60} y={10} w={180} name=“Singleton” color={c} fields={[”-instance: Singleton”]} methods={[”-Singleton()  // private”,”+getInstance(): Singleton”,”+operation(): void”]}/>
<path d="M 240 55 C 270 55 270 28 240 28" fill="none" stroke={c} strokeWidth={1.4}/>
<polygon points="240,24 233,28 240,32" fill={c}/>
<text x={275} y={44} fill={c} fontSize={8.5} fontFamily="JetBrains Mono,monospace">self</text>
</svg>
),
“factory-method”: (c) => (
<svg viewBox="0 0 520 230" width="100%" style={{maxWidth:520}}>
<UMLBox x={10}  y={10}  w={130} name=“Button”       stereo=“interface” color={c} methods={[”+render()”,”+onClick()”]}/>
<UMLBox x={10}  y={140} w={130} name=“WinButton”    color={c} methods={[”+render()”,”+onClick()”]}/>
<UMLBox x={155} y={140} w={130} name=“MacButton”    color={c} methods={[”+render()”,”+onClick()”]}/>
<UMLBox x={300} y={10}  w={130} name=“Dialog”       stereo=“abstract” color={c} methods={[”+createButton(): Button”,”+render()”]}/>
<UMLBox x={300} y={140} w={100} name=“WinDialog”    color={c} methods={[”+createButton()”]}/>
<UMLBox x={410} y={140} w={100} name=“MacDialog”    color={c} methods={[”+createButton()”]}/>
<Arr x1={75}  y1={140} x2={75}  y2={88}  color={c} hollow label="implements"/>
<Arr x1={220} y1={140} x2={110} y2={88}  color={c} hollow/>
<Arr x1={350} y1={140} x2={365} y2={88}  color={c} hollow label="extends"/>
<Arr x1={460} y1={140} x2={425} y2={88}  color={c} hollow/>
<Arr x1={365} y1={55}  x2={145} y2={50}  color={c} dashed label="«creates»" labelDy={-8}/>
</svg>
),
builder: (c) => (
<svg viewBox="0 0 480 200" width="100%" style={{maxWidth:480}}>
<UMLBox x={10}  y={20}  w={120} name=“Builder”   stereo=“interface” color={c} methods={[”+buildA()”,”+buildB()”,”+getResult()”]}/>
<UMLBox x={150} y={20}  w={140} name=“ConcreteBuilder” color={c} methods={[”+buildA()”,”+buildB()”,”+getResult(): Product”]}/>
<UMLBox x={310} y={20}  w={110} name=“Director”  color={c} methods={[”+construct()”]} fields={[”-builder: Builder”]}/>
<UMLBox x={150} y={150} w={140} name=“Product”   color={c} fields={[”+partA”,”+partB”]}/>
<Arr x1={150} y1={60} x2={130} y2={60} color={c} hollow label="implements"/>
<Arr x1={310} y1={50} x2={290} y2={50} color={c} dashed label="uses"/>
<Arr x1={220} y1={110} x2={220} y2={150} color={c} dashed label="«creates»"/>
</svg>
),
adapter: (c) => (
<svg viewBox="0 0 460 170" width="100%" style={{maxWidth:460}}>
<UMLBox x={10}  y={40}  w={110} name=“Target”   stereo=“interface” color={c} methods={[”+request()”]}/>
<UMLBox x={170} y={10}  w={140} name=“Adapter”  color={c} fields={[”-adaptee: Adaptee”]} methods={[”+request()”]}/>
<UMLBox x={330} y={40}  w={120} name=“Adaptee”  color={c} methods={[”+specificRequest()”]}/>
<UMLBox x={10}  y={120} w={110} name="Client"   color={c}/>
<Arr x1={170} y1={62} x2={120} y2={72} color={c} hollow label="implements"/>
<Arr x1={310} y1={62} x2={330} y2={68} color={c} dashed label="wraps"/>
<Arr x1={65}  y1={120} x2={65}  y2={95} color={c} dashed label="uses"/>
</svg>
),
decorator: (c) => (
<svg viewBox="0 0 460 200" width="100%" style={{maxWidth:460}}>
<UMLBox x={150} y={10}  w={140} name=“Component”    stereo=“interface” color={c} methods={[”+operation()”]}/>
<UMLBox x={10}  y={130} w={130} name=“Concrete”     color={c} methods={[”+operation()”]}/>
<UMLBox x={160} y={130} w={140} name=“Decorator”    stereo=“abstract” color={c} fields={[”-wrappee: Component”]} methods={[”+operation()”]}/>
<UMLBox x={320} y={130} w={130} name=“ConcreteDecorator” color={c} methods={[”+operation()”,”+extra()”]}/>
<Arr x1={75}  y1={130} x2={200} y2={88}  color={c} hollow label="implements"/>
<Arr x1={230} y1={130} x2={230} y2={88}  color={c} hollow/>
<Arr x1={385} y1={130} x2={300} y2={165} color={c} hollow label="extends"/>
<path d="M 230 150 C 145 150 145 35 215 35" fill="none" stroke={c} strokeWidth={1.3} strokeDasharray="4,2"/>
<polygon points="215,31 208,35 215,39" fill={c}/>
<text x={120} y={105} fill={c} fontSize={8} fontFamily="JetBrains Mono,monospace">wraps</text>
</svg>
),
facade: (c) => (
<svg viewBox="0 0 460 190" width="100%" style={{maxWidth:460}}>
<UMLBox x={10}  y={70}  w={90}  name="Client"   color={c}/>
<UMLBox x={140} y={70}  w={110} name=“Facade”   color={c} methods={[”+operation()”]}/>
<UMLBox x={300} y={10}  w={130} name=“SubSystemA” color={c} methods={[”+doA()”]}/>
<UMLBox x={300} y={80}  w={130} name=“SubSystemB” color={c} methods={[”+doB()”]}/>
<UMLBox x={300} y={150} w={130} name=“SubSystemC” color={c} methods={[”+doC()”]}/>
<Arr x1={100} y1={100} x2={140} y2={100} color={c} dashed label="uses"/>
<Arr x1={250} y1={90}  x2={300} y2={40}  color={c} dashed/>
<Arr x1={250} y1={100} x2={300} y2={110} color={c} dashed/>
<Arr x1={250} y1={110} x2={300} y2={170} color={c} dashed/>
</svg>
),
proxy: (c) => (
<svg viewBox="0 0 420 160" width="100%" style={{maxWidth:420}}>
<UMLBox x={10}  y={50}  w={110} name=“Subject”     stereo=“interface” color={c} methods={[”+request()”]}/>
<UMLBox x={160} y={10}  w={120} name=“Proxy”       color={c} fields={[”-real: RealSubject”]} methods={[”+request()”]}/>
<UMLBox x={160} y={110} w={120} name=“RealSubject” color={c} methods={[”+request()”]}/>
<Arr x1={160} y1={50} x2={120} y2={80} color={c} hollow label="implements"/>
<Arr x1={220} y1={80} x2={220} y2={110} color={c} dashed label="wraps"/>
<Arr x1={160} y1={140} x2={120} y2={100} color={c} hollow/>
</svg>
),
strategy: (c) => (
<svg viewBox="0 0 440 160" width="100%" style={{maxWidth:440}}>
<UMLBox x={10}  y={50}  w={130} name=“Context”    color={c} fields={[”-strategy: Strategy”]} methods={[”+doWork()”,”+setStrategy()”]}/>
<UMLBox x={190} y={10}  w={130} name=“Strategy”   stereo=“interface” color={c} methods={[”+execute(data)”]}/>
<UMLBox x={140} y={110} w={120} name=“ConcreteA”  color={c} methods={[”+execute(data)”]}/>
<UMLBox x={275} y={110} w={120} name=“ConcreteB”  color={c} methods={[”+execute(data)”]}/>
<Arr x1={140} y1={80} x2={115} y2={80} color={c} dashed label="uses"/>
<Arr x1={200} y1={110} x2={230} y2={78} color={c} hollow label="implements"/>
<Arr x1={335} y1={110} x2={300} y2={78} color={c} hollow/>
</svg>
),
observer: (c) => (
<svg viewBox="0 0 480 190" width="100%" style={{maxWidth:480}}>
<UMLBox x={10}  y={10}  w={160} name=“Subject”         stereo=“interface” color={c} methods={[”+subscribe(o)”,”+unsubscribe(o)”,”+notify()”]}/>
<UMLBox x={10}  y={130} w={160} name=“ConcreteSubject” color={c} fields={[”-state”]} methods={[”+getState()”,”+setState()”]}/>
<UMLBox x={260} y={10}  w={130} name=“Observer”        stereo=“interface” color={c} methods={[”+update()”]}/>
<UMLBox x={260} y={130} w={140} name=“ConcreteObserver” color={c} methods={[”+update()”]}/>
<Arr x1={85}  y1={130} x2={85}  y2={90}  color={c} hollow label="extends"/>
<Arr x1={325} y1={130} x2={325} y2={78}  color={c} hollow label="implements"/>
<Arr x1={170} y1={50}  x2={260} y2={50}  color={c} dashed label="notifies"/>
</svg>
),
cor: (c) => (
<svg viewBox="0 0 440 170" width="100%" style={{maxWidth:440}}>
<UMLBox x={10}  y={10}  w={140} name=“Handler”    stereo=“abstract” color={c} fields={[”-next: Handler”]} methods={[”+handle(req)”,”+setNext(h)”]}/>
<UMLBox x={10}  y={130} w={130} name=“ConcreteH1” color={c} methods={[”+handle(req)”]}/>
<UMLBox x={155} y={130} w={130} name=“ConcreteH2” color={c} methods={[”+handle(req)”]}/>
<UMLBox x={300} y={130} w={130} name=“ConcreteH3” color={c} methods={[”+handle(req)”]}/>
<Arr x1={75}  y1={130} x2={75}  y2={90}  color={c} hollow label="extends"/>
<Arr x1={220} y1={130} x2={105} y2={88}  color={c} hollow/>
<Arr x1={365} y1={130} x2={130} y2={85}  color={c} hollow/>
<path d="M 150 40 C 190 40 190 20 150 20" fill="none" stroke={c} strokeWidth={1.3}/>
<polygon points="150,16 143,20 150,24" fill={c}/>
<text x={195} y={33} fill={c} fontSize={8.5} fontFamily="JetBrains Mono,monospace">next</text>
</svg>
),
command: (c) => (
<svg viewBox="0 0 480 190" width="100%" style={{maxWidth:480}}>
<UMLBox x={10}  y={10}  w={110} name=“Invoker”  color={c} fields={[”-history: Cmd[]”]} methods={[”+run(cmd)”,”+undo()”]}/>
<UMLBox x={170} y={10}  w={120} name=“Command”  stereo=“interface” color={c} methods={[”+execute()”,”+undo()”]}/>
<UMLBox x={170} y={120} w={130} name=“ConcreteCmd” color={c} fields={[”-receiver: Rcv”]} methods={[”+execute()”,”+undo()”]}/>
<UMLBox x={340} y={10}  w={120} name=“Receiver” color={c} methods={[”+action()”]}/>
<Arr x1={120} y1={50} x2={170} y2={50} color={c} dashed label="creates"/>
<Arr x1={235} y1={120} x2={235} y2={78} color={c} hollow label="implements"/>
<Arr x1={300} y1={155} x2={400} y2={78} color={c} dashed label="calls"/>
</svg>
),
state: (c) => (
<svg viewBox="0 0 440 170" width="100%" style={{maxWidth:440}}>
<UMLBox x={10}  y={50}  w={130} name=“Context” color={c} fields={[”-state: State”]} methods={[”+request()”,”+setState()”]}/>
<UMLBox x={200} y={10}  w={120} name=“State”   stereo=“interface” color={c} methods={[”+handle(ctx)”]}/>
<UMLBox x={145} y={115} w={120} name=“StateA”  color={c} methods={[”+handle(ctx)”]}/>
<UMLBox x={275} y={115} w={120} name=“StateB”  color={c} methods={[”+handle(ctx)”]}/>
<Arr x1={140} y1={85}  x2={230} y2={68}  color={c} dashed label="delegates"/>
<Arr x1={205} y1={115} x2={240} y2={78}  color={c} hollow label="implements"/>
<Arr x1={335} y1={115} x2={300} y2={78}  color={c} hollow/>
</svg>
),
// ── New patterns ────────────────────────────────────────────────────────────
“abstract-factory”: (c) => (
<svg viewBox="0 0 560 250" width="100%" style={{maxWidth:560}}>
<UMLBox x={10}  y={20}  w={150} name=“AbstractFactory” stereo=“interface” color={c} methods={[”+createButton(): Btn”,”+createCheckbox(): Chk”]}/>
<UMLBox x={10}  y={160} w={150} name=“WinFactory”  color={c} methods={[”+createButton()”,”+createCheckbox()”]}/>
<UMLBox x={175} y={160} w={150} name=“MacFactory”  color={c} methods={[”+createButton()”,”+createCheckbox()”]}/>
<UMLBox x={360} y={20}  w={110} name=“Button”      stereo=“interface” color={c} methods={[”+render()”]}/>
<UMLBox x={360} y={130} w={110} name=“WinButton”   color={c} methods={[”+render()”]}/>
<UMLBox x={480} y={130} w={70}  name=“MacButton”   color={c} methods={[”+render()”]}/>
<Arr x1={85}  y1={160} x2={85}  y2={100} color={c} hollow label="implements"/>
<Arr x1={250} y1={160} x2={130} y2={100} color={c} hollow/>
<Arr x1={415} y1={130} x2={415} y2={78}  color={c} hollow label="implements"/>
<Arr x1={515} y1={130} x2={455} y2={78}  color={c} hollow/>
<Arr x1={160} y1={190} x2={360} y2={75}  color={c} dashed label="«creates»" labelDy={-8}/>
</svg>
),
prototype: (c) => (
<svg viewBox="0 0 380 170" width="100%" style={{maxWidth:380}}>
<UMLBox x={110} y={10}  w={150} name=“Prototype”    stereo=“interface” color={c} methods={[”+clone(): Prototype”]}/>
<UMLBox x={10}  y={120} w={140} name=“ConcreteProtoA” color={c} fields={[”-field1”]} methods={[”+clone()”]}/>
<UMLBox x={165} y={120} w={140} name=“ConcreteProtoB” color={c} fields={[”-field2”]} methods={[”+clone()”]}/>
<Arr x1={80}  y1={120} x2={160} y2={78} color={c} hollow label="implements"/>
<Arr x1={235} y1={120} x2={215} y2={78} color={c} hollow/>
<path d="M 150 148 C 95 148 95 30 155 30" fill="none" stroke={c} strokeWidth={1.3} strokeDasharray="4,2"/>
<polygon points="155,26 148,30 155,34" fill={c}/>
<text x={60} y={100} fill={c} fontSize={8} fontFamily="JetBrains Mono,monospace">self-copy</text>
</svg>
),
composite: (c) => (
<svg viewBox="0 0 440 200" width="100%" style={{maxWidth:440}}>
<UMLBox x={140} y={10}  w={150} name=“Component”  stereo=“abstract” color={c} methods={[”+operation()”,”+add(c)”,”+remove(c)”]}/>
<UMLBox x={20}  y={140} w={130} name=“Leaf”       color={c} methods={[”+operation()”]}/>
<UMLBox x={170} y={140} w={150} name=“Composite”  color={c} fields={[”-children: Component[]”]} methods={[”+operation()”,”+add(c)”,”+remove(c)”]}/>
<Arr x1={85}  y1={140} x2={185} y2={88}  color={c} hollow label="extends"/>
<Arr x1={245} y1={140} x2={220} y2={88}  color={c} hollow/>
<path d="M 245 162 C 340 162 340 40 295 40" fill="none" stroke={c} strokeWidth={1.3} strokeDasharray="4,2"/>
<polygon points="295,36 288,40 295,44" fill={c}/>
<text x={345} y={105} fill={c} fontSize={8} fontFamily="JetBrains Mono,monospace">children</text>
</svg>
),
mediator: (c) => (
<svg viewBox="0 0 460 200" width="100%" style={{maxWidth:460}}>
<UMLBox x={160} y={10}  w={140} name=“Mediator”    stereo=“interface” color={c} methods={[”+notify(sender,evt)”]}/>
<UMLBox x={160} y={130} w={150} name=“ConcreteMediator” color={c} fields={[”-compA”,”-compB”]} methods={[”+notify(sender,evt)”]}/>
<UMLBox x={10}  y={80}  w={120} name=“ComponentA”  color={c} fields={[”-m: Mediator”]} methods={[”+doA()”]}/>
<UMLBox x={330} y={80}  w={120} name=“ComponentB”  color={c} fields={[”-m: Mediator”]} methods={[”+doB()”]}/>
<Arr x1={235} y1={130} x2={235} y2={78}  color={c} hollow label="implements"/>
<Arr x1={130} y1={110} x2={160} y2={70}  color={c} dashed label="notifies"/>
<Arr x1={330} y1={110} x2={300} y2={70}  color={c} dashed/>
<Arr x1={310} y1={155} x2={310} y2={115} color={c} dashed label="coordinates"/>
</svg>
),
“template-method”: (c) => (
<svg viewBox="0 0 380 200" width="100%" style={{maxWidth:380}}>
<UMLBox x={90}  y={10}  w={200} name=“AbstractClass” stereo=“abstract” color={c} methods={[”+templateMethod()  // final”,”+step1()  // abstract”,”+step2()  // abstract”,”+hook()   // optional”]}/>
<UMLBox x={20}  y={155} w={155} name=“ConcreteClassA” color={c} methods={[”+step1()”,”+step2()”]}/>
<UMLBox x={195} y={155} w={155} name=“ConcreteClassB” color={c} methods={[”+step1()”,”+step2()”,”+hook()”]}/>
<Arr x1={97}  y1={155} x2={160} y2={120} color={c} hollow label="extends"/>
<Arr x1={272} y1={155} x2={230} y2={120} color={c} hollow/>
</svg>
),
// Architectural patterns
mvc: (c) => (
<svg viewBox="0 0 460 200" width="100%" style={{maxWidth:460}}>
<UMLBox x={10}  y={70}  w={120} name=“Model”      color={c} methods={[”+getData()”,”+setData()”,”+notify()”]}/>
<UMLBox x={170} y={10}  w={120} name=“View”       color={c} methods={[”+render()”,”+getUserInput()”]}/>
<UMLBox x={170} y={130} w={120} name=“Controller” color={c} methods={[”+handleInput()”,”+updateModel()”]}/>
<Arr x1={170} y1={45}  x2={130} y2={90}  color={c} dashed label="observes"/>
<Arr x1={215} y1={130} x2={180} y2={100} color={c} dashed label="updates"/>
<Arr x1={290} y1={155} x2={290} y2={78}  color={c} dashed label="reads"/>
<Arr x1={170} y1={160} x2={130} y2={110} color={c} dashed/>
</svg>
),
repository: (c) => (
<svg viewBox="0 0 460 190" width="100%" style={{maxWidth:460}}>
<UMLBox x={10}  y={70}  w={110} name=“Service”      color={c} methods={[”+doWork()”]}/>
<UMLBox x={180} y={10}  w={145} name=“IRepository”  stereo=“interface” color={c} methods={[”+findById(id)”,”+save(entity)”,”+delete(id)”]}/>
<UMLBox x={180} y={130} w={145} name=“SqlRepository” color={c} methods={[”+findById(id)”,”+save(entity)”,”+delete(id)”]}/>
<UMLBox x={340} y={130} w={110} name=“Entity”       color={c} fields={[”+id”,”+data”]}/>
<Arr x1={120} y1={100} x2={180} y2={70}  color={c} dashed label="uses"/>
<Arr x1={252} y1={130} x2={252} y2={88}  color={c} hollow label="implements"/>
<Arr x1={325} y1={165} x2={340} y2={165} color={c} dashed label="manages"/>
</svg>
),
cqrs: (c) => (
<svg viewBox="0 0 500 210" width="100%" style={{maxWidth:500}}>
<UMLBox x={10}  y={80}  w={110} name="Client"      color={c}/>
<UMLBox x={170} y={20}  w={130} name=“CommandBus”  color={c} methods={[”+dispatch(cmd)”]}/>
<UMLBox x={170} y={130} w={130} name=“QueryBus”    color={c} methods={[”+execute(query)”]}/>
<UMLBox x={360} y={20}  w={130} name=“WriteModel”  color={c} methods={[”+handle(cmd)”]}/>
<UMLBox x={360} y={130} w={130} name=“ReadModel”   color={c} methods={[”+handle(query)”]}/>
<Arr x1={120} y1={88}  x2={170} y2={65}  color={c} dashed label="commands"/>
<Arr x1={120} y1={110} x2={170} y2={155} color={c} dashed label="queries"/>
<Arr x1={300} y1={55}  x2={360} y2={55}  color={c} dashed/>
<Arr x1={300} y1={165} x2={360} y2={165} color={c} dashed/>
</svg>
),
“event-sourcing”: (c) => (
<svg viewBox="0 0 500 200" width="100%" style={{maxWidth:500}}>
<UMLBox x={10}  y={70}  w={110} name="Command"    color={c}/>
<UMLBox x={170} y={70}  w={130} name=“Aggregate”  color={c} methods={[”+handle(cmd)”,”+apply(event)”]}/>
<UMLBox x={170} y={150} w={130} name=“EventStore” color={c} methods={[”+append(event)”,”+load(id)”]}/>
<UMLBox x={360} y={20}  w={130} name=“Event”      color={c} fields={[”+type”,”+payload”,”+timestamp”]}/>
<UMLBox x={360} y={120} w={130} name=“Projection” color={c} methods={[”+on(event)”]}/>
<Arr x1={120} y1={105} x2={170} y2={105} color={c} dashed label="sends"/>
<Arr x1={235} y1={140} x2={235} y2={150} color={c} dashed label="stores"/>
<Arr x1={300} y1={95}  x2={360} y2={60}  color={c} dashed label="emits"/>
<Arr x1={300} y1={175} x2={360} y2={155} color={c} dashed label="replays"/>
</svg>
),
};

// ─── SEQUENCE DIAGRAMS ────────────────────────────────────────────────────────
function Lifeline({ x, y0, y1, name, color }) {
const bw = Math.max(80, name.length*7.5+20), bh=28;
return (
<g>
<rect x={x-bw/2} y={y0} width={bw} height={bh} rx={3} fill="#0d0f14" stroke={color} strokeWidth={1.4}/>
<text x={x} y={y0+18} fill={color} fontSize={10} textAnchor="middle" fontFamily="JetBrains Mono,monospace" fontWeight={600}>{name}</text>
<line x1={x} y1={y0+bh} x2={x} y2={y1} stroke={color} strokeWidth={1} strokeDasharray="5,3" opacity={0.4}/>
</g>
);
}
function ActBar({ x, y, h, color }) {
return <rect x={x-6} y={y} width={12} height={h} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.2} rx={1}/>;
}
function SeqArr({ x1,y1,x2,y2,label=””,ret=false,color=”#a8ff78” }) {
const id = useRef(`s${Math.random().toString(36).slice(2,7)}`).current;
const [fx,tx] = x1<x2 ? [x1,x2-9] : [x1,x2+9];
const fill = ret ? “none” : color;
const orient = x1<x2 ? “auto” : “auto-start-reverse”;
return (
<g>
<defs><marker id={id} markerWidth={9} markerHeight={9} refX={8} refY={4.5} orient={orient}>
<polygon points="0,0 9,4.5 0,9" fill={fill} stroke={color} strokeWidth={1.2}/>
</marker></defs>
<line x1={fx} y1={y1} x2={tx} y2={y2} stroke={color} strokeWidth={1.5} strokeDasharray={ret?“5,3”:“none”} markerEnd={`url(#${id})`}/>
{label && <text x={(x1+x2)/2} y={Math.min(y1,y2)-5} fill={color} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono,monospace">{label}</text>}
</g>
);
}

const SequenceDiagrams = {
“abstract-factory”: (c) => (
<svg viewBox="0 0 520 280" width="100%" style={{maxWidth:520}}>
<Lifeline x={70}  y0={10} y1={270} name=":Client"      color={c}/>
<Lifeline x={230} y0={10} y1={270} name=":WinFactory"  color={c}/>
<Lifeline x={410} y0={10} y1={270} name=":WinButton"   color={c}/>
<ActBar x={230} y={80}  h={120} color={c}/>
<ActBar x={410} y={130} h={30}  color={c}/>
<ActBar x={410} y={185} h={30}  color={c}/>
<SeqArr x1={70}  y1={85}  x2={230} y2={85}  label="new WinFactory()"      color={c}/>
<SeqArr x1={70}  y1={115} x2={230} y2={115} label="createButton()"        color={c}/>
<SeqArr x1={230} y1={135} x2={410} y2={135} label="new WinButton()"       color={c}/>
<SeqArr x1={410} y1={160} x2={230} y2={160} label=": WinButton"  ret      color={c}/>
<SeqArr x1={230} y1={178} x2={70}  y2={178} label=": Button"     ret      color={c}/>
<SeqArr x1={70}  y1={200} x2={230} y2={200} label="createCheckbox()"      color={c}/>
<SeqArr x1={230} y1={220} x2={70}  y2={220} label=": Checkbox"   ret      color={c}/>
<text x={15} y={95}  fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">1</text>
<text x={15} y={125} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">2</text>
<text x={15} y={210} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">3</text>
</svg>
),
mediator: (c) => (
<svg viewBox="0 0 520 300" width="100%" style={{maxWidth:520}}>
<Lifeline x={70}  y0={10} y1={290} name=":CompA"    color={c}/>
<Lifeline x={260} y0={10} y1={290} name=":Mediator" color={c}/>
<Lifeline x={450} y0={10} y1={290} name=":CompB"    color={c}/>
<ActBar x={260} y={90}  h={100} color={c}/>
<ActBar x={450} y={150} h={50}  color={c}/>
<ActBar x={70}  y={220} h={40}  color={c}/>
<SeqArr x1={70}  y1={80}  x2={260} y2={80}  label="doA() triggers event"         color={c}/>
<SeqArr x1={70}  y1={95}  x2={260} y2={95}  label="notify(this, 'aChanged')"     color={c}/>
<SeqArr x1={260} y1={155} x2={450} y2={155} label="doB()"                        color={c}/>
<SeqArr x1={450} y1={185} x2={260} y2={185} label=": ok"              ret        color={c}/>
<SeqArr x1={260} y1={215} x2={70}  y2={215} label="reactToB()"                  color={c}/>
<SeqArr x1={70}  y1={255} x2={260} y2={255} label=": done"            ret        color={c}/>
<text x={15} y={95}  fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">1</text>
<text x={15} y={160} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">2</text>
<text x={15} y={220} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">3</text>
</svg>
),
“template-method”: (c) => (
<svg viewBox="0 0 480 280" width="100%" style={{maxWidth:480}}>
<Lifeline x={70}  y0={10} y1={270} name=":Client"        color={c}/>
<Lifeline x={240} y0={10} y1={270} name=":AbstractClass"  color={c}/>
<Lifeline x={420} y0={10} y1={270} name=":ConcreteClass"  color={c}/>
<ActBar x={240} y={80}  h={150} color={c}/>
<ActBar x={420} y={115} h={30}  color={c}/>
<ActBar x={420} y={165} h={30}  color={c}/>
<SeqArr x1={70}  y1={85}  x2={240} y2={85}  label="templateMethod()"          color={c}/>
<SeqArr x1={240} y1={120} x2={420} y2={120} label="step1()  // abstract"      color={c}/>
<SeqArr x1={420} y1={140} x2={240} y2={140} label=": done"          ret       color={c}/>
<SeqArr x1={240} y1={170} x2={420} y2={170} label="step2()  // abstract"      color={c}/>
<SeqArr x1={420} y1={190} x2={240} y2={190} label=": done"          ret       color={c}/>
<SeqArr x1={240} y1={215} x2={70}  y2={215} label=": complete"      ret       color={c}/>
<text x={15} y={128} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">2</text>
<text x={15} y={178} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">3</text>
<text x={280} y={108} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace" fontStyle="italic">fixed skeleton in AbstractClass</text>
</svg>
),
“factory-method”: (c) => (
<svg viewBox="0 0 500 260" width="100%" style={{maxWidth:500}}>
<Lifeline x={70}  y0={10} y1={250} name=":Client"         color={c}/>
<Lifeline x={230} y0={10} y1={250} name=":WinDialog"      color={c}/>
<Lifeline x={410} y0={10} y1={250} name=":WinButton"      color={c}/>
<ActBar x={230} y={80}  h={80}  color={c}/>
<ActBar x={410} y={130} h={40}  color={c}/>
<SeqArr x1={70}  y1={85}  x2={230} y2={85}  label="render()"                    color={c}/>
<SeqArr x1={230} y1={115} x2={410} y2={115} label="createButton() → WinButton"  color={c}/>
<SeqArr x1={410} y1={150} x2={230} y2={150} label=": WinButton"       ret color={c}/>
<SeqArr x1={230} y1={175} x2={410} y2={175} label="render()"                    color={c}/>
<SeqArr x1={230} y1={195} x2={70}  y2={195} label=": rendered"        ret color={c}/>
<text x={15} y={95}  fill="#6b7280" fontSize={8.5} fontFamily="JetBrains Mono,monospace">1</text>
<text x={15} y={125} fill="#6b7280" fontSize={8.5} fontFamily="JetBrains Mono,monospace">2</text>
<text x={15} y={180} fill="#6b7280" fontSize={8.5} fontFamily="JetBrains Mono,monospace">3</text>
</svg>
),
strategy: (c) => (
<svg viewBox="0 0 480 260" width="100%" style={{maxWidth:480}}>
<Lifeline x={70}  y0={10} y1={250} name=":Client"   color={c}/>
<Lifeline x={230} y0={10} y1={250} name=":Context"  color={c}/>
<Lifeline x={400} y0={10} y1={250} name=":Strategy" color={c}/>
<ActBar x={230} y={80}  h={120} color={c}/>
<ActBar x={400} y={140} h={40}  color={c}/>
<SeqArr x1={70}  y1={85}  x2={230} y2={85}  label="setStrategy(s)"       color={c}/>
<SeqArr x1={70}  y1={120} x2={230} y2={120} label="doWork(data)"         color={c}/>
<SeqArr x1={230} y1={145} x2={400} y2={145} label="execute(data)"        color={c}/>
<SeqArr x1={400} y1={170} x2={230} y2={170} label=": result"   ret       color={c}/>
<SeqArr x1={230} y1={200} x2={70}  y2={200} label=": result"   ret       color={c}/>
</svg>
),
observer: (c) => (
<svg viewBox="0 0 520 290" width="100%" style={{maxWidth:520}}>
<Lifeline x={60}  y0={10} y1={280} name=":Client"    color={c}/>
<Lifeline x={210} y0={10} y1={280} name=":Subject"   color={c}/>
<Lifeline x={360} y0={10} y1={280} name=":ObserverA" color={c}/>
<Lifeline x={470} y0={10} y1={280} name=":ObserverB" color={c}/>
<ActBar x={210} y={80}  h={140} color={c}/>
<ActBar x={360} y={160} h={30}  color={c}/>
<ActBar x={470} y={195} h={30}  color={c}/>
<SeqArr x1={60}  y1={85}  x2={210} y2={85}  label="subscribe(a)"  color={c}/>
<SeqArr x1={60}  y1={115} x2={210} y2={115} label="subscribe(b)"  color={c}/>
<SeqArr x1={60}  y1={145} x2={210} y2={145} label="setState(x)"   color={c}/>
<SeqArr x1={210} y1={165} x2={360} y2={165} label="update()"      color={c}/>
<SeqArr x1={360} y1={185} x2={210} y2={185} label=": ok" ret      color={c}/>
<SeqArr x1={210} y1={200} x2={470} y2={200} label="update()"      color={c}/>
<SeqArr x1={470} y1={220} x2={210} y2={220} label=": ok" ret      color={c}/>
</svg>
),
cor: (c) => (
<svg viewBox="0 0 580 320" width="100%" style={{maxWidth:580}}>
<Lifeline x={55}  y0={10} y1={310} name=":Client" color={c}/>
<Lifeline x={190} y0={10} y1={310} name=":L1"     color={c}/>
<Lifeline x={320} y0={10} y1={310} name=":L2"     color={c}/>
<Lifeline x={460} y0={10} y1={310} name=":L3"     color={c}/>
<ActBar x={190} y={80}  h={190} color={c}/>
<ActBar x={320} y={140} h={120} color={c}/>
<ActBar x={460} y={200} h={60}  color={c}/>
<rect x={35} y={130} width={530} height={70} rx={3} fill="none" stroke="#f59e0b" strokeWidth={1.2}/>
<text x={42} y={142} fill="#f59e0b" fontSize={9} fontFamily="JetBrains Mono,monospace">alt [sev>1]</text>
<rect x={205} y={190} width={360} height={65} rx={3} fill="none" stroke="#ff6b35" strokeWidth={1.2}/>
<text x={212} y={202} fill="#ff6b35" fontSize={9} fontFamily="JetBrains Mono,monospace">opt [sev>2]</text>
<SeqArr x1={55}  y1={85}  x2={190} y2={85}  label="handle(sev=3)"   color={c}/>
<SeqArr x1={190} y1={148} x2={320} y2={148} label="handle(sev=3)"   color={c}/>
<SeqArr x1={320} y1={208} x2={460} y2={208} label="handle(sev=3)"   color={c}/>
<SeqArr x1={460} y1={245} x2={320} y2={245} label=": resolved" ret  color={c}/>
<SeqArr x1={320} y1={265} x2={190} y2={265} label=": resolved" ret  color={c}/>
<SeqArr x1={190} y1={285} x2={55}  y2={285} label=": resolved" ret  color={c}/>
</svg>
),
command: (c) => (
<svg viewBox="0 0 520 290" width="100%" style={{maxWidth:520}}>
<Lifeline x={60}  y0={10} y1={280} name=":Client"   color={c}/>
<Lifeline x={200} y0={10} y1={280} name=":Invoker"  color={c}/>
<Lifeline x={350} y0={10} y1={280} name=":Command"  color={c}/>
<Lifeline x={470} y0={10} y1={280} name=":Receiver" color={c}/>
<ActBar x={200} y={80}  h={60}  color={c}/>
<ActBar x={350} y={155} h={60}  color={c}/>
<ActBar x={470} y={190} h={30}  color={c}/>
<SeqArr x1={60}  y1={85}  x2={200} y2={85}  label="execute(cmd)"   color={c}/>
<SeqArr x1={200} y1={100} x2={350} y2={100} label="→ history"      color={c}/>
<SeqArr x1={200} y1={130} x2={350} y2={130} label="execute()"      color={c}/>
<SeqArr x1={350} y1={160} x2={470} y2={160} label="action()"       color={c}/>
<SeqArr x1={470} y1={205} x2={350} y2={205} label=": ok" ret       color={c}/>
<SeqArr x1={200} y1={240} x2={350} y2={240} label="undo()"         color={c}/>
<SeqArr x1={350} y1={260} x2={200} y2={260} label=": undone" ret   color={c}/>
</svg>
),
};

// ─── PATTERN DATA ─────────────────────────────────────────────────────────────
const PATTERNS = [
{ id:“singleton”,      name:“Singleton”,       category:“Creational”,
oneliner:“One instance only — controlled global access point.”,
what:“Restricts a class to a single instance and provides a static access method.”,
why:“When exactly one object must coordinate across the system — config, logging, thread pools.”,
when:“Database connection pools, logging services, application config, service locators.”,
whenNot:“When global state makes testing hard. When it becomes a god object. Concurrency-heavy scenarios without thread-safety.”,
participants:[“Singleton — private constructor + static getInstance()”],
realWorld:[“Logger.getInstance()”,“ConfigManager”,“Database connection pool”,“Application registry”],
confusedWith:[{name:“Static Class”,why:“Singleton can implement interfaces and be lazily initialized; static classes cannot”}],
relatedPatterns:[“Abstract Factory (often implemented as Singleton)”,“Facade (often Singleton)”,“Flyweight (uses shared instances)”],
tradeoffs:[“✓ Single controlled instance”,“✓ Lazy init possible”,“✗ Hard to unit test”,“✗ Hides dependencies”,“✗ Thread safety needs care”],
starterQuestions:[“When does Singleton become an anti-pattern?”,“How do you make it thread-safe in Java?”,“Singleton vs dependency injection?”],
code:`class Singleton {
private static instance: Singleton | null = null;
private constructor() {}

static getInstance(): Singleton {
if (!Singleton.instance)
Singleton.instance = new Singleton();
return Singleton.instance;
}

doWork(): void { /* … */ }
}

const a = Singleton.getInstance();
const b = Singleton.getInstance();
console.log(a === b); // true`, }, { id:"factory-method", name:"Factory Method",  category:"Creational", oneliner:"Let subclasses decide which objects to create.", what:"Defines an interface for creating objects but lets subclasses decide which class to instantiate.", why:"Avoids hardcoding class names. When subclasses should control object creation.", when:"Frameworks that allow user extension, platform-specific UI, parsers, serializers.", whenNot:"Only one product type that never changes — direct construction is simpler.", participants:["Creator — declares factory method","ConcreteCreator — overrides it","Product — interface for objects created","ConcreteProduct — actual product"], realWorld:["Cross-platform UI widget factories","Logger factory (file/console/network)","Document editors","Plugin systems"], confusedWith:[{name:"Abstract Factory",why:"Abstract Factory creates families of products; Factory Method creates one product via subclassing"}], relatedPatterns:["Abstract Factory (uses Factory Methods)","Template Method (similar structure)","Prototype (alternative to subclassing)"], tradeoffs:["✓ Decouples creation from use","✓ Open/Closed for new products","✗ Can cause subclass explosion","✗ Client may need to subclass Creator"], starterQuestions:["Factory Method vs Abstract Factory?","When over just a constructor?","Show me this in Python"], hasSequence: true, code:`interface Button { render(): void; }

class WindowsButton implements Button {
render() { console.log(“Windows button”); }
}
class MacButton implements Button {
render() { console.log(“Mac button”); }
}

abstract class Dialog {
abstract createButton(): Button;  // factory method
render() { this.createButton().render(); }
}

class WindowsDialog extends Dialog {
createButton() { return new WindowsButton(); }
}
class MacDialog extends Dialog {
createButton() { return new MacButton(); }
}`, }, { id:"builder",       name:"Builder",           category:"Creational", oneliner:"Construct complex objects step-by-step with a fluent interface.", what:"Separates construction of a complex object from its representation.", why:"Avoids telescoping constructors. Same build steps can produce different representations.", when:"Complex objects with many optional parts. Query builders, HTTP clients, document generators.", whenNot:"Simple objects with few fields — constructor or factory is enough.", participants:["Builder — step interfaces","ConcreteBuilder — implements steps","Director — orchestrates order","Product — the result"], realWorld:["SQL query builders","HTTP request builders","StringBuilder","Pizza/order builders"], confusedWith:[{name:"Abstract Factory",why:"Abstract Factory returns product immediately; Builder assembles step-by-step"}], relatedPatterns:["Composite (Builders often construct Composite trees)","Abstract Factory"], tradeoffs:["✓ Fine-grained construction control","✓ Same process → different results","✗ More code for simple objects","✗ Client must know which builder"], starterQuestions:["Builder vs config object?","Is the Director mandatory?","Builder vs Abstract Factory?"], code:`class QueryBuilder {
private parts: string[] = [];
private conditions: string[] = [];

select(…fields: string[]) {
this.parts.push(`SELECT ${fields.join(”, “)}`);
return this;
}
from(table: string) {
this.parts.push(`FROM ${table}`);
return this;
}
where(cond: string) {
this.conditions.push(cond);
return this;
}
build(): string {
if (this.conditions.length)
this.parts.push(`WHERE ${this.conditions.join(” AND “)}`);
return this.parts.join(” “);
}
}

new QueryBuilder()
.select(“id”,“name”)
.from(“users”)
.where(“active=true”)
.build();`, }, { id:"abstract-factory", name:"Abstract Factory", category:"Creational", oneliner:"Create families of related objects without specifying their concrete classes.", what:"Provides an interface for creating families of related or dependent objects without specifying their concrete classes. Think of it as a factory of factories.", why:"When a system must be independent of how its products are created. Ensures product families are always used together and never mixed (WinButton with MacCheckbox).", when:"Cross-platform UI toolkits, database driver families, theme/skin systems. Any time you have families of related products that must be used consistently.", whenNot:"When you only have one product type — Factory Method is simpler. When adding a new product type requires changing the factory interface (hard to extend).", participants:["AbstractFactory — interface with createX() methods for each product","ConcreteFactory — creates one product family (WinFactory, MacFactory)","AbstractProduct — interface per product type (Button, Checkbox)","ConcreteProduct — specific product (WinButton, MacButton)","Client — uses only abstract interfaces"], realWorld:["Cross-platform UI frameworks (Windows/Mac/Web widgets)","Database toolkit (MySQL/Postgres driver families)","Theme systems (dark/light component sets)","Cloud provider SDKs (AWS vs Azure service families)"], confusedWith:[{name:"Factory Method",why:"Factory Method uses inheritance — one product per subclass. Abstract Factory uses composition — one factory creates a whole product family"}], relatedPatterns:["Factory Method (Abstract Factory often uses Factory Methods internally)","Singleton (ConcreteFactories are often Singletons)","Prototype (ConcreteFactory can use Prototype to create products)"], tradeoffs:["✓ Product family consistency guaranteed","✓ Decouples client from concrete products","✓ Easy to swap whole product families","✗ Hard to add new product types (must change all factories)","✗ More classes and interfaces"], starterQuestions:["Abstract Factory vs Factory Method — the real difference?","How do you add a new product type without breaking existing factories?","Show me this in a React theming system"], hasSequence: true, code:`// Abstract products
interface Button   { render(): void; }
interface Checkbox { check(): void;  }

// Concrete products — Windows family
class WinButton   implements Button   { render() { console.log(“Win button”);   } }
class WinCheckbox implements Checkbox { check()  { console.log(“Win checkbox”); } }

// Concrete products — Mac family
class MacButton   implements Button   { render() { console.log(“Mac button”);   } }
class MacCheckbox implements Checkbox { check()  { console.log(“Mac checkbox”); } }

// Abstract factory
interface GUIFactory {
createButton():   Button;
createCheckbox(): Checkbox;
}

// Concrete factories — each creates one consistent family
class WinFactory implements GUIFactory {
createButton()   { return new WinButton();   }
createCheckbox() { return new WinCheckbox(); }
}
class MacFactory implements GUIFactory {
createButton()   { return new MacButton();   }
createCheckbox() { return new MacCheckbox(); }
}

// Client — works only with abstract interfaces
class App {
private btn: Button;
private chk: Checkbox;
constructor(factory: GUIFactory) {
this.btn = factory.createButton();    // no concrete classes
this.chk = factory.createCheckbox(); // always consistent family
}
render() { this.btn.render(); this.chk.check(); }
}

// Swap entire UI family at one injection point
const app = new App(new WinFactory());
app.render(); // → Win button, Win checkbox`, }, { id:"prototype",     name:"Prototype",          category:"Creational", oneliner:"Clone existing objects instead of constructing new ones from scratch.", what:"Specifies the kinds of objects to create using a prototypical instance and creates new objects by copying this prototype.", why:"When object creation is expensive (deep DB fetch, complex init), or when you need copies of an object with slight variations. Avoids re-running expensive construction.", when:"Game objects (clone enemy templates), configuration objects (clone base config and modify), undo/redo (clone state before mutation), cache warming.", whenNot:"When objects are simple to construct. When deep vs shallow copy semantics are ambiguous or dangerous in your domain.", participants:["Prototype — interface with clone() method","ConcretePrototype — implements clone(), copies its own state","Client — creates new objects by cloning prototype"], realWorld:["Game enemy/unit templates","Document/template cloning","Object caching (clone from cache)","JavaScript Object.assign / spread operator","Java's Cloneable interface"], confusedWith:[{name:"Factory Method",why:"Factory Method creates from scratch via constructor. Prototype copies an existing object — useful when creation is expensive or object is complex to initialize"}], relatedPatterns:["Abstract Factory (can use Prototypes to create products)","Composite (Prototype often used to clone Composite trees)","Memento (both capture and restore object state)"], tradeoffs:["✓ Clone expensive objects cheaply","✓ Reduce subclassing for variations","✓ Runtime addition of new object types","✗ Deep copy of complex objects is tricky","✗ Circular references need careful handling"], starterQuestions:["Deep copy vs shallow copy — what's the difference in Prototype?","How does JavaScript prototype chain relate to this pattern?","When would I use Prototype over a constructor?"], code:`interface Cloneable { clone(): this; }

class GameUnit implements Cloneable {
constructor(
public name: string,
public hp: number,
public skills: string[],
public position: { x: number; y: number }
) {}

clone(): this {
// Deep copy — new object with copies of all nested state
return Object.assign(
Object.create(Object.getPrototypeOf(this)),
{
…this,
skills: […this.skills],          // copy array
position: { …this.position },    // copy nested object
}
);
}
}

// Prototype registry — cache expensive-to-create templates
class UnitRegistry {
private prototypes = new Map<string, GameUnit>();

register(name: string, unit: GameUnit) {
this.prototypes.set(name, unit);
}

spawn(name: string): GameUnit {
const proto = this.prototypes.get(name);
if (!proto) throw new Error(`Unknown unit: ${name}`);
return proto.clone();  // cheap copy, not re-init
}
}

const registry = new UnitRegistry();

// Expensive creation happens once
registry.register(“orc”, new GameUnit(“Orc”, 100, [“slash”,“block”], {x:0,y:0}));

// Cheap cloning from then on
const orc1 = registry.spawn(“orc”);
const orc2 = registry.spawn(“orc”);
orc1.position = { x: 10, y: 5 };   // independent copies
console.log(orc2.position);          // { x: 0, y: 0 }`, }, { id:"adapter",       name:"Adapter",           category:"Structural", oneliner:"Bridge incompatible interfaces without modifying either.", what:"Wraps an incompatible object so it works with a different interface.", why:"Integrate third-party libs or legacy code without changing either side.", when:"Legacy system integration, third-party wrappers, incremental refactoring.", whenNot:"When you control both interfaces — just refactor.", participants:["Target — interface client expects","Adaptee — existing incompatible class","Adapter — wraps Adaptee, implements Target","Client — uses Target only"], realWorld:["XML→JSON adapter","Legacy payment gateway wrapper","Arrays.asList() in Java","ORM driver adapters"], confusedWith:[{name:"Facade",why:"Facade simplifies a complex subsystem; Adapter makes two incompatible interfaces compatible"}], relatedPatterns:["Bridge (similar structure, different intent)","Decorator (also wraps, but adds behavior)","Proxy (also wraps, controls access)"], tradeoffs:["✓ No modifications to existing code","✓ Single Responsibility","✗ Many adapters = complexity","✗ Sometimes easier to refactor"], starterQuestions:["Adapter vs Facade?","Class adapter vs object adapter?","How does Adapter support Open/Closed?"], code:`interface JsonSource { getData(): object[]; }

class LegacyXml {
getXml(): string { return “<data><item id='1'/></data>”; }
}

class XmlJsonAdapter implements JsonSource {
constructor(private xml: LegacyXml) {}
getData(): object[] {
const raw = this.xml.getXml();
return [{ id: 1 }]; // parse XML → JSON
}
}

const source: JsonSource = new XmlJsonAdapter(new LegacyXml());
source.getData(); // client unaware of XML`, }, { id:"decorator",     name:"Decorator",          category:"Structural", oneliner:"Stack behaviors onto objects dynamically without subclassing.", what:"Wraps objects in decorators that add behavior while delegating to the wrapped object.", why:"Avoids subclass explosion when combining features. Compose behaviors at runtime.", when:"Cross-cutting concerns (logging, caching, compression, auth). When inheritance would cause too many classes.", whenNot:"When decoration order is hard to reason about. When you need to remove specific layers mid-stack.", participants:["Component — interface","ConcreteComponent — base","Decorator — abstract wrapper","ConcreteDecorator — adds behavior"], realWorld:["Java I/O streams","HTTP middleware","React Higher-Order Components","Logging/caching wrappers"], confusedWith:[{name:"Proxy",why:"Proxy controls access to one object; Decorator adds behavior and can stack multiple times"}], relatedPatterns:["Composite (both use recursive composition)","Strategy (alternative for changing behavior)","Chain of Responsibility (similar stacking)"], tradeoffs:["✓ Add responsibilities without subclassing","✓ Runtime composition","✗ Many small objects","✗ Order can matter unexpectedly"], starterQuestions:["Decorator vs Inheritance?","Decorator vs Proxy?","Show me Decorator for caching"], code:`interface DataSource { write(d: string): void; read(): string; }

class FileSource implements DataSource {
write(d: string) { /* disk */ }
read(): string { return “raw”; }
}
class Wrap implements DataSource {
constructor(protected w: DataSource) {}
write(d: string) { this.w.write(d); }
read(): string { return this.w.read(); }
}
class Encrypt extends Wrap {
write(d: string) { super.write(btoa(d)); }
read(): string { return atob(super.read()); }
}
class Compress extends Wrap {
write(d: string) { super.write(”[zip]”+d); }
read(): string { return super.read().replace(”[zip]”,””); }
}

const src = new Compress(new Encrypt(new FileSource()));
src.write(“hello”); // compressed + encrypted`, }, { id:"facade",        name:"Facade",             category:"Structural", oneliner:"Simplify a complex subsystem with one clean entry point.", what:"A class providing a simplified interface to a complex subsystem.", why:"Reduces coupling, makes common cases easy without removing advanced access.", when:"Subsystems with complex interdependencies. Layered architecture entry points.", whenNot:"When clients need fine-grained control. Don't let Facade become a god object.", participants:["Facade — simplified interface","Subsystem classes — real workers","Client — uses Facade only"], realWorld:["Computer startup button","Compiler facade (lex/parse/codegen)","Payment facade (fraud/billing/gateway)"], confusedWith:[{name:"Adapter",why:"Adapter makes two incompatible interfaces work together; Facade simplifies one complex subsystem"}], relatedPatterns:["Abstract Factory (Facade for object creation)","Mediator (reduces coupling between objects, not client/subsystem)","Singleton (Facades are often Singletons)"], tradeoffs:["✓ Isolates complexity","✓ Reduces coupling","✗ Can become a god object","✗ May hide useful features"], starterQuestions:["Facade vs Adapter?","When does Facade become anti-pattern?","Facade vs Mediator?"], code:`class VideoDecoder { decode(f:string) { return {}; } }
class AudioDecoder { decode(f:string) { return {}; } }
class VideoEncoder { encode(v:any,f:string) { return Buffer.from(””); } }
class FileMuxer    { mux(v:Buffer,a:Buffer) { } }

class VideoFacade {
private vd=new VideoDecoder(), ad=new AudioDecoder();
private ve=new VideoEncoder(), fm=new FileMuxer();

convert(file: string, fmt: string): void {
const video = this.ve.encode(this.vd.decode(file), fmt);
const audio = this.ad.decode(file) as any;
this.fm.mux(video, audio);
// client needs zero knowledge of internals
}
}

new VideoFacade().convert(“input.avi”,“mp4”);`, }, { id:"proxy",         name:"Proxy",              category:"Structural", oneliner:"Control access to an object with a same-interface surrogate.", what:"A substitute that controls access to the real object — same interface, different behavior layer.", why:"Add lazy init, caching, logging, or access control without changing the real object.", when:"Lazy loading, caching, ACL, instrumentation, remote resources.", whenNot:"When the overhead adds latency with no benefit.", participants:["Subject — common interface","RealSubject — actual worker","Proxy — wraps and controls access"], realWorld:["Virtual proxy for large images","Cache proxy","Protection proxy (ACL)","ORM lazy loading"], confusedWith:[{name:"Decorator",why:"Decorator is about adding behavior; Proxy is about controlling access. Both wrap, but different intent"}], relatedPatterns:["Decorator (similar wrapping structure)","Adapter (also wraps, but for interface conversion)","Facade (simplifies, doesn't control)"], tradeoffs:["✓ Access control without touching real object","✓ Caching/logging for free","✗ Latency","✗ Stale cache risk"], starterQuestions:["Proxy vs Decorator — how to tell them apart?","Types of Proxy?","How does virtual proxy enable lazy loading?"], code:`interface ImageService { get(url: string): string; }

class RealImage implements ImageService {
get(url: string): string {
console.log(`Fetching ${url}…`);
return `<img:\${url}>`;
}
}

class CacheProxy implements ImageService {
private cache = new Map<string, string>();
private real = new RealImage();

get(url: string): string {
if (this.cache.has(url)) return this.cache.get(url)!;
const img = this.real.get(url);
this.cache.set(url, img);
return img;
}
}

const svc: ImageService = new CacheProxy();
svc.get(“photo.jpg”); // fetches
svc.get(“photo.jpg”); // cache hit`, }, { id:"composite",     name:"Composite",          category:"Structural", oneliner:"Compose objects into tree structures and treat individual objects and compositions uniformly.", what:"Composes objects into tree structures to represent part-whole hierarchies. Lets clients treat individual objects (Leaf) and compositions (Composite) identically through a common interface.", why:"When you need to represent hierarchical structures (trees) and want client code to work uniformly regardless of whether it's dealing with a single item or a whole subtree.", when:"File systems (files and folders), DOM/UI component trees, org charts, menu systems, arithmetic expression trees, scene graphs in games.", whenNot:"When the hierarchy is shallow and unlikely to nest. When Leaf and Composite need very different interfaces — the uniformity assumption breaks down.", participants:["Component — abstract interface for both Leaf and Composite","Leaf — no children, does actual work","Composite — has children Component[], delegates operation to them","Client — uses Component interface, unaware if Leaf or Composite"], realWorld:["HTML DOM (elements contain elements)","React component tree","File system (files and directories)","UI widget hierarchy","Arithmetic expression trees"], confusedWith:[{name:"Decorator",why:"Decorator also wraps a Component, but adds behavior to one object. Composite manages a collection of children and delegates to all of them"}], relatedPatterns:["Decorator (similar recursive composition)","Iterator (traverse Composite trees)","Visitor (add operations to Composite tree without changing it)","Builder (often used to build Composite trees)"], tradeoffs:["✓ Uniform treatment of leaf and composite","✓ Easy to add new component types","✓ Recursive tree operations are clean","✗ Hard to restrict what goes in a Composite","✗ Can over-generalise — not every hierarchy fits"], starterQuestions:["Composite vs Decorator — they both wrap, what's different?","How do you traverse a Composite tree?","Show me Composite in a file system"], code:`// Component — uniform interface for leaf and composite
abstract class FileSystemItem {
constructor(public name: string) {}
abstract getSize(): number;
abstract display(indent?: number): void;
}

// Leaf — no children
class File extends FileSystemItem {
constructor(name: string, private size: number) { super(name); }
getSize(): number { return this.size; }
display(indent = 0) {
console.log(`${”  “.repeat(indent)}📄 ${this.name} (${this.size}KB)`);
}
}

// Composite — contains children of type Component
class Directory extends FileSystemItem {
private children: FileSystemItem[] = [];

add(item: FileSystemItem)    { this.children.push(item); }
remove(item: FileSystemItem) { this.children = this.children.filter(c=>c!==item); }

// Delegates to all children — client doesn’t know if leaf or composite
getSize(): number { return this.children.reduce((sum,c) => sum + c.getSize(), 0); }
display(indent = 0) {
console.log(`${”  “.repeat(indent)}📁 ${this.name}/`);
this.children.forEach(c => c.display(indent + 1));
}
}

const root = new Directory(“root”);
const src  = new Directory(“src”);
src.add(new File(“index.ts”, 12));
src.add(new File(“utils.ts”, 8));
root.add(src);
root.add(new File(“README.md”, 3));

root.display();
// 📁 root/
//   📁 src/
//     📄 index.ts (12KB)
//     📄 utils.ts (8KB)
//   📄 README.md (3KB)
console.log(root.getSize()); // 23`, }, { id:"strategy",      name:"Strategy",           category:"Behavioral", oneliner:"Swap algorithms at runtime — encapsulate and make them interchangeable.", what:"Extracts algorithms into separate classes with a common interface. Context delegates to current strategy.", why:"Eliminates conditionals for algorithm selection. New algorithm = new class.", when:"Payment methods, sorting, compression, auth strategies, rendering modes.", whenNot:"2-3 strategies that never change — a simple function parameter is cleaner.", participants:["Context — holds Strategy, delegates","Strategy — algorithm interface","ConcreteStrategy — one algorithm"], realWorld:["Payment (Credit/PayPal/Crypto)","Sort algorithms","Compression formats","Auth (OAuth/JWT/SAML)"], confusedWith:[{name:"State",why:"Strategy is selected by client and stays; State transitions itself based on context conditions"}], relatedPatterns:["State (similar structure, different intent)","Command (Strategy encapsulates action; Command encapsulates request)","Template Method (uses inheritance; Strategy uses composition)"], tradeoffs:["✓ Open/Closed for new strategies","✓ Eliminates conditionals","✓ Runtime swap","✗ Client must know strategies","✗ Overhead for simple cases"], starterQuestions:["Strategy vs State?","Strategy with lambdas?","Show me Strategy replacing a switch statement"], hasSequence: true, code:`interface SortStrategy { sort(data: number[]): number[]; }

class QuickSort implements SortStrategy {
sort(d: number[]) { return […d].sort((a,b)=>a-b); }
}
class BubbleSort implements SortStrategy {
sort(d: number[]) {
const a=[…d];
for(let i=0;i<a.length;i++)
for(let j=0;j<a.length-i-1;j++)
if(a[j]>a[j+1]) [a[j],a[j+1]]=[a[j+1],a[j]];
return a;
}
}

class Sorter {
constructor(private s: SortStrategy) {}
setStrategy(s: SortStrategy) { this.s = s; }
sort(d: number[]) { return this.s.sort(d); }
}

const sorter = new Sorter(new QuickSort());
sorter.sort([3,1,4]);
sorter.setStrategy(new BubbleSort()); // swap at runtime`, }, { id:"observer",      name:"Observer",           category:"Behavioral", oneliner:"Notify all dependents automatically when one object changes state.", what:"Subject keeps a list of observers; notifies all when its state changes.", why:"Decouples publisher from subscribers. Neither knows how many or who the other is.", when:"Event systems, UI data binding, pub/sub, reactive state management.", whenNot:"When strict notification order matters. When cascade of updates is hard to trace.", participants:["Subject — maintains list, notifies","Observer — update() interface","ConcreteSubject — holds state","ConcreteObserver — reacts"], realWorld:["DOM events","Redux subscriptions","React state → re-render","Pub/sub queues"], confusedWith:[{name:"Mediator",why:"Observer: subjects notify observers directly. Mediator: all communication goes through a central hub"}], relatedPatterns:["Mediator (central hub vs direct notify)","Singleton (EventEmitter often Singleton)","Chain of Responsibility (both pass events, different mechanism)"], tradeoffs:["✓ Loose coupling","✓ Dynamic subscribe/unsubscribe","✗ Memory leaks if not removed","✗ Unexpected update order","✗ Cascade hard to debug"], starterQuestions:["Observer vs pub/sub?","Push vs pull Observer?","How to prevent Observer memory leaks?"], hasSequence: true, code:`interface Observer { update(event: string, data: unknown): void; }

class EventEmitter {
private listeners = new Map<string, Observer[]>();
on(e: string, o: Observer) {
this.listeners.set(e, […(this.listeners.get(e)??[]), o]);
}
off(e: string, o: Observer) {
this.listeners.set(e, (this.listeners.get(e)??[]).filter(x=>x!==o));
}
emit(e: string, data: unknown) {
(this.listeners.get(e)??[]).forEach(o => o.update(e, data));
}
}

class UserStore extends EventEmitter {
private name = “”;
setName(n: string) { this.name=n; this.emit(“change”,{name:n}); }
}

const store = new UserStore();
store.on(“change”, { update: (_,d) => console.log(“UI:”, d) });
store.setName(“Alice”); // observer notified`, }, { id:"cor",           name:"Chain of Responsibility", category:"Behavioral", oneliner:"Pass a request along a handler chain until one handles it.", what:"Handlers are linked; each either processes the request or forwards it to the next.", why:"Decouples sender from receiver. Handlers can be added/removed/reordered without touching others.", when:"Support ticket escalation, HTTP middleware, event bubbling, auth pipelines, logging filters.", whenNot:"When every handler must process the request (use Observer). When guaranteed handling is needed.", participants:["Handler — handle() and setNext()","ConcreteHandler — handles or forwards","Client — sends to first handler"], realWorld:["Express.js middleware","Support escalation","DOM event bubbling","Logging filters","ATM dispensing"], confusedWith:[{name:"Observer",why:"Observer notifies ALL observers; CoR passes to ONE handler that can stop the chain"}], relatedPatterns:["Command (CoR can use Command objects as requests)","Composite (CoR can traverse a Composite tree)","Decorator (both chain, but Decorator always calls next)"], tradeoffs:["✓ Decouples sender/receiver","✓ Add/remove handlers freely","✗ No guarantee of handling","✗ Hard to trace request flow","✗ Per-hop performance cost"], starterQuestions:["CoR vs Observer?","Guarantee the request is always handled?","CoR in Express middleware?"], hasSequence: true, code:`abstract class Handler {
private next: Handler | null = null;
setNext(h: Handler): Handler { this.next=h; return h; }
handle(req: number): string | null {
return this.next?.handle(req) ?? null;
}
}

class L1 extends Handler {
handle(sev: number) { return sev<=1 ? “L1 resolved” : super.handle(sev); }
}
class L2 extends Handler {
handle(sev: number) { return sev<=2 ? “L2 resolved” : super.handle(sev); }
}
class L3 extends Handler {
handle(sev: number) { return sev<=3 ? “L3 resolved” : super.handle(sev); }
}

const chain = new L1();
chain.setNext(new L2()).setNext(new L3());
chain.handle(1); // “L1 resolved”
chain.handle(3); // passes L1, L2 → “L3 resolved”`, }, { id:"command",       name:"Command",            category:"Behavioral", oneliner:"Encapsulate requests as objects for undo/redo, queuing, and logging.", what:"Turns a request into an object with execute() and undo(). Decouples invoker from receiver.", why:"Enables undo/redo, history, queuing, and transactional behavior without coupling.", when:"Text editors, transaction systems, task queues, macro recording, GUI actions.", whenNot:"Simple function calls with no history/queuing needs — the structure overhead isn't worth it.", participants:["Command — execute()+undo()","ConcreteCommand — uses Receiver","Receiver — does real work","Invoker — stores history","Client — creates Commands"], realWorld:["Editor undo/redo","Database transactions","Job schedulers","Git commit/revert","Remote control buttons"], confusedWith:[{name:"Strategy",why:"Strategy encapsulates an algorithm; Command encapsulates a request with state (for undo)"}], relatedPatterns:["Memento (store state for Command undo)","Observer (Commands can be queued and observed)","Prototype (clone Commands for history)"], tradeoffs:["✓ Undo/redo","✓ Decouple invoker/receiver","✓ Macro composition","✗ Many small classes","✗ Undo logic complexity"], starterQuestions:["How to implement undo with Command?","Command vs Strategy?","Command in a job queue?"], hasSequence: true, code:`interface Command { execute(): void; undo(): void; }

class Editor {
private text = “”;
insert(s: string) { this.text += s; }
delete(n: number) { this.text = this.text.slice(0,-n); }
get() { return this.text; }
}

class InsertCmd implements Command {
constructor(private e: Editor, private s: string) {}
execute() { this.e.insert(this.s); }
undo()    { this.e.delete(this.s.length); }
}

class History {
private stack: Command[] = [];
run(cmd: Command) { cmd.execute(); this.stack.push(cmd); }
undo() { this.stack.pop()?.undo(); }
}

const e=new Editor(), h=new History();
h.run(new InsertCmd(e,“Hello”));
h.run(new InsertCmd(e,” World”));
e.get();    // “Hello World”
h.undo();
e.get();    // “Hello”`, }, { id:"state",         name:"State",              category:"Behavioral", oneliner:"Let an object change behavior by swapping its internal state object.", what:"State-specific behavior lives in separate State classes. Context delegates to current state, which can transition itself.", why:"Eliminates large switch/if-else on state. Each state is self-contained and testable.", when:"Traffic lights, vending machines, order workflows, TCP connections, game character states.", whenNot:"2-3 states that rarely change — a boolean/enum is simpler.", participants:["Context — delegates to current State","State — interface for state behavior","ConcreteState — implements behavior, triggers transitions"], realWorld:["Traffic light","Order status (Pending→Processing→Shipped→Delivered)","TCP connection states","Document workflow (Draft→Review→Published)"], confusedWith:[{name:"Strategy",why:"Strategy: client chooses and sets algorithm; State: transitions itself internally based on conditions"}], relatedPatterns:["Strategy (similar structure, opposite control)","Singleton (States are often Singletons)","Flyweight (share state objects across contexts)"], tradeoffs:["✓ Eliminates state conditionals","✓ Open/Closed for new states","✓ Transitions localized","✗ More classes","✗ Overkill for 2-3 states"], starterQuestions:["State vs Strategy — the real difference?","Who controls transitions — Context or State?","State for a traffic light?"], code:`interface OrderState { confirm(): void; ship(): void; cancel(): void; }

class Order {
state: OrderState = new Pending(this);
confirm() { this.state.confirm(); }
ship()    { this.state.ship(); }
cancel()  { this.state.cancel(); }
setState(s: OrderState) { this.state = s; }
}

class Pending implements OrderState {
constructor(private o: Order) {}
confirm() { console.log(“Confirmed”); this.o.setState(new Processing(this.o)); }
ship()    { console.log(“Must confirm first”); }
cancel()  { console.log(“Cancelled”); }
}
class Processing implements OrderState {
constructor(private o: Order) {}
confirm() { console.log(“Already confirmed”); }
ship()    { console.log(“Shipped”); this.o.setState(new Shipped(this.o)); }
cancel()  { console.log(“Too late”); }
}
class Shipped implements OrderState {
constructor(private o: Order) {}
confirm() { console.log(“Already shipped”); }
ship()    { console.log(“Already shipped”); }
cancel()  { console.log(“Cannot cancel shipped order”); }
}`, }, { id:"mediator",      name:"Mediator",           category:"Behavioral", oneliner:"Reduce chaotic dependencies between objects by routing all communication through a central hub.", what:"Defines an object that encapsulates how a set of objects interact. Objects no longer refer to each other directly — they communicate only through the mediator.", why:"Eliminates the many-to-many web of references between objects. Adding new colleagues means adding logic only to the mediator, not to every existing object.", when:"Chat rooms, air traffic control, UI forms where controls react to each other, event buses, workflow orchestrators.", whenNot:"When there are only a few components with simple interactions. Don't mediate what two objects can simply call directly.", participants:["Mediator — interface for notify()","ConcreteMediator — knows all colleagues, implements coordination","Colleague — holds mediator ref, calls notify() instead of other colleagues"], realWorld:["Air traffic control tower","Chat room server","UI dialog orchestrator","Event bus / message broker","MVC Controller"], confusedWith:[{name:"Observer",why:"Observer: subject notifies all subscribers broadcast-style. Mediator: colleagues send events to one hub which routes selectively — centralized vs distributed"}], relatedPatterns:["Observer (Mediator often uses Observer internally)","Facade (Mediator coordinates peers; Facade simplifies subsystem to outsiders)","Command (Commands can be routed through Mediator)"], tradeoffs:["✓ Eliminates many-to-many coupling","✓ Centralizes coordination logic","✓ Colleagues become simpler","✗ Mediator can become a god object","✗ Single point of failure"], starterQuestions:["Mediator vs Observer — when do I choose each?","How is MVC Controller related to Mediator?","Show me Mediator for a UI form with dependent fields"], hasSequence: true, code:`interface Mediator { notify(sender: object, event: string): void; }

abstract class Component {
constructor(protected mediator: Mediator) {}
}

class LoginForm extends Component {
private valid = false;
setEmail(email: string) {
this.valid = email.includes(”@”);
this.mediator.notify(this, “emailChanged”);
}
isValid() { return this.valid; }
}

class SubmitButton extends Component {
enable()  { console.log(“Button enabled”);  }
disable() { console.log(“Button disabled”); }
}

class ErrorMsg extends Component {
show(msg: string) { console.log(`Error: ${msg}`); }
hide()            { console.log(“Error hidden”); }
}

class AuthDialog implements Mediator {
constructor(
private form: LoginForm,
private btn:  SubmitButton,
private err:  ErrorMsg
) {}

notify(sender: object, event: string): void {
if (sender === this.form && event === “emailChanged”) {
if (this.form.isValid()) { this.btn.enable();  this.err.hide(); }
else                     { this.btn.disable(); this.err.show(“Invalid email”); }
}
}
}

const form = new LoginForm(null!);
const btn  = new SubmitButton(null!);
const err  = new ErrorMsg(null!);
const dialog = new AuthDialog(form, btn, err);
form.setEmail(“alice”);       // disable, show error
form.setEmail(“alice@x.com”); // enable, hide error`, }, { id:"template-method", name:"Template Method", category:"Behavioral", oneliner:"Define a fixed algorithm skeleton in a base class; let subclasses fill in specific steps.", what:"Defines the skeleton of an algorithm in a base class method, deferring specific steps to subclasses. Subclasses override steps without changing the overall structure.", why:"Eliminates code duplication when multiple classes share the same algorithmic skeleton but differ in specific steps.", when:"Data processing pipelines, framework hooks, report generators, game AI turn structure, testing setUp/tearDown.", whenNot:"When the skeleton itself varies — use Strategy (composition) instead. When you want to avoid inheritance for the variation.", participants:["AbstractClass — defines templateMethod() with fixed skeleton and abstract/hook steps","ConcreteClass — implements abstract steps, optionally overrides hooks","Hook — optional step with default (often empty) implementation"], realWorld:["React lifecycle (render, componentDidMount)","JUnit setUp/tearDown","Data import pipelines","Game AI turn structure","HTTP request processing"], confusedWith:[{name:"Strategy",why:"Template Method: inheritance — subclasses override steps at compile time. Strategy: composition — inject different algorithm at runtime. Template Method is static; Strategy is dynamic"}], relatedPatterns:["Strategy (composition alternative to Template Method inheritance)","Factory Method (often called within template methods)","Observer (hooks can notify observers)"], tradeoffs:["✓ Eliminates duplicate skeleton code","✓ Enforces invariant algorithm structure","✗ Tight inheritance coupling","✗ Liskov risk if subclasses change semantics","✗ Can lead to deep hierarchies"], starterQuestions:["Template Method vs Strategy — which is better?","What's the difference between an abstract step and a hook?","Show me Template Method in a data pipeline"], hasSequence: true, code:`abstract class DataImporter {
// Template method — defines the invariant sequence
import(source: string): void {
const raw  = this.readData(source);
const data = this.parseData(raw);
this.validateData(data);        // hook — optional
const out  = this.transformData(data);
this.saveData(out);
}

protected abstract readData(source: string): string;
protected abstract parseData(raw: string): object[];
protected abstract transformData(data: object[]): object[];
protected abstract saveData(data: object[]): void;
protected validateData(data: object[]): void {} // hook, no-op default
}

class CsvImporter extends DataImporter {
protected readData(s: string)          { return `id,name\n1,Alice\n2,Bob`; }
protected parseData(raw: string)       { return raw.split(”\n”).slice(1).map(l => { const [id,name]=l.split(”,”); return {id:+id,name}; }); }
protected transformData(d: object[])   { return d.map((r:any) => ({…r, name:r.name.toUpperCase()})); }
protected saveData(d: object[])        { console.log(“Saved”, d.length, “records”); }
}

class StrictCsvImporter extends CsvImporter {
protected validateData(d: object[]): void {
if (d.length === 0) throw new Error(“Empty dataset”);
console.log(`Validated ${d.length} records`);
}
}

new CsvImporter().import(“data.csv”);
new StrictCsvImporter().import(“data.csv”);`, }, // ── ARCHITECTURAL ────────────────────────────────────────────────────────── { id:"mvc",           name:"MVC",                category:"Architectural", oneliner:"Separate data (Model), presentation (View), and user interaction (Controller).", what:"Divides application into three interconnected components: Model owns data/logic, View renders UI, Controller handles input and updates Model.", why:"Separates concerns so UI and logic can evolve independently. Enables parallel development and testing.", when:"Web frameworks (Rails, Django, Laravel), desktop apps, any app needing testable separation of UI and logic.", whenNot:"Simple scripts or single-screen UIs where the separation adds overhead without benefit.", participants:["Model — data, business logic, state","View — renders Model data","Controller — handles input, orchestrates Model+View"], realWorld:["Rails, Django, Laravel","Spring MVC","ASP.NET MVC","UIKit (iOS)"], confusedWith:[{name:"MVVM",why:"MVVM uses two-way data binding (ViewModel); MVC uses a Controller that explicitly updates View"}], relatedPatterns:["Observer (Model notifies View via Observer)","Strategy (Controller can swap strategies)","Composite (Views often compose)"], tradeoffs:["✓ Separation of concerns","✓ Independent testing","✓ Parallel team development","✗ Controller can bloat (fat controller)","✗ Can over-engineer simple UIs"], starterQuestions:["MVC vs MVVM vs MVP?","Where does business logic live in MVC?","How does MVC work in a REST API?"], code:`// Model
class UserModel {
private users: {id:number,name:string}[] = [];
getAll() { return this.users; }
add(name: string) {
this.users.push({id: Date.now(), name});
this.notify();
}
private listeners: Function[] = [];
onChange(fn: Function) { this.listeners.push(fn); }
private notify() { this.listeners.forEach(fn=>fn()); }
}

// View
class UserView {
render(users: {id:number,name:string}[]) {
console.log(“Users:”, users.map(u=>u.name).join(”, “));
}
}

// Controller
class UserController {
constructor(private model: UserModel, private view: UserView) {
model.onChange(() => view.render(model.getAll()));
}
addUser(name: string) { this.model.add(name); }
}

const m=new UserModel(), v=new UserView();
const ctrl=new UserController(m,v);
ctrl.addUser(“Alice”); // View auto-updates`, }, { id:"repository",    name:"Repository",         category:"Architectural", oneliner:"Abstract data access behind a collection-like interface — decouple domain from persistence.", what:"A repository mediates between domain and data mapping layers. It gives the domain a collection-like interface for accessing domain objects.", why:"Swappable data sources. Testable domain logic (mock repo). Centralized query logic.", when:"Domain-driven design, any app where data source may change, when unit testing data access.", whenNot:"Simple CRUD apps where the abstraction adds no value. When ORM already provides sufficient abstraction.", participants:["IRepository — interface with CRUD and query methods","ConcreteRepository — implements with SQL/Mongo/etc","Entity — domain object","Service — uses IRepository, not concrete class"], realWorld:["Spring Data repositories","Entity Framework","ActiveRecord (implicit)","Any DAO pattern"], confusedWith:[{name:"DAO",why:"DAO is closer to raw data access; Repository is domain-oriented and works with Entities, not rows"}], relatedPatterns:["Unit of Work (tracks changes across multiple repositories)","Factory (repositories often use factories)","Specification (encapsulate query logic)"], tradeoffs:["✓ Swappable data source","✓ Testable domain logic","✓ Centralized queries","✗ Extra abstraction layer","✗ Can leak ORM specifics"], starterQuestions:["Repository vs DAO?","Unit of Work + Repository?","How to mock a repository for tests?"], code:`interface IUserRepo {
findById(id: number): User | null;
findAll(): User[];
save(user: User): void;
delete(id: number): void;
}

// Production implementation
class SqlUserRepo implements IUserRepo {
findById(id: number) { /* SQL SELECT */ return null; }
findAll() { /* SQL SELECT * */ return []; }
save(user: User) { /* INSERT/UPDATE */ }
delete(id: number) { /* DELETE */ }
}

// Test implementation
class InMemoryUserRepo implements IUserRepo {
private store: User[] = [];
findById(id: number) { return this.store.find(u=>u.id===id)??null; }
findAll() { return this.store; }
save(user: User) { this.store.push(user); }
delete(id: number) { this.store=this.store.filter(u=>u.id!==id); }
}

// Service depends on interface — not implementation
class UserService {
constructor(private repo: IUserRepo) {}
getActive() { return this.repo.findAll().filter(u=>u.active); }
}`, }, { id:"cqrs",          name:"CQRS",               category:"Architectural", oneliner:"Separate read (Query) and write (Command) models for scalability and clarity.", what:"Command Query Responsibility Segregation splits the model handling writes from the model handling reads.", why:"Read and write workloads are asymmetric. Separate models can be independently optimized, scaled, and tested.", when:"High-traffic systems, event-sourced systems, complex domains where read/write models differ significantly.", whenNot:"Simple CRUD apps. Small teams where the complexity outweighs the benefit.", participants:["Command — represents a write intent","CommandHandler — processes command, mutates state","Query — represents a read request","QueryHandler — returns read model data","Event Bus — optional, for async coordination"], realWorld:["Event-driven microservices","Large e-commerce (order write vs catalog read)","Banking systems","Audit-heavy domains"], confusedWith:[{name:"Event Sourcing",why:"CQRS splits read/write models. Event Sourcing stores state as events. They often go together but are independent"}], relatedPatterns:["Event Sourcing (often paired)","Mediator (command/query bus is a Mediator)","Repository (each side may use a repository)"], tradeoffs:["✓ Independent scaling of reads/writes","✓ Optimized read models","✓ Clear audit trail","✗ Eventual consistency complexity","✗ More infrastructure","✗ Overkill for simple apps"], starterQuestions:["CQRS vs standard layered arch?","CQRS + Event Sourcing — must I use both?","How to handle eventual consistency?"], code:`// Commands (write side)
interface Command {}
class CreateOrderCmd implements Command {
constructor(public items: string[], public userId: number) {}
}
class CreateOrderHandler {
handle(cmd: CreateOrderCmd): void {
// validate, mutate write model, emit event
console.log(`Order created for user ${cmd.userId}`);
}
}

// Queries (read side — different model, optimized for reads)
interface Query<T> { execute(): T; }
interface OrderSummary { id:number; status:string; total:number; }

class GetOrdersQuery implements Query<OrderSummary[]> {
constructor(private userId: number) {}
execute(): OrderSummary[] {
// reads from denormalized read model / projection
return [{ id:1, status:“shipped”, total:99 }];
}
}

// Dispatcher (Mediator)
class CommandBus {
dispatch(cmd: Command): void {
if (cmd instanceof CreateOrderCmd) new CreateOrderHandler().handle(cmd);
}
}`, }, { id:"event-sourcing", name:"Event Sourcing",    category:"Architectural", oneliner:"Store state as an immutable sequence of events — replay them to rebuild any state.", what:"Instead of storing current state, store every event that led to it. State is derived by replaying events from the event store.", why:"Full audit trail. Time travel (replay to any point). Event-driven integration. Append-only writes are fast.", when:"Financial systems, audit-heavy domains, collaborative real-time apps, systems that need replayable history.", whenNot:"Simple CRUD apps. When eventual consistency is hard to explain to stakeholders. High query complexity for current state.", participants:["Event — immutable record of something that happened","Aggregate — processes commands, emits events","EventStore — append-only log of events","Projection — builds read model from events"], realWorld:["Banking transaction ledgers","Git (commits are events)","Kafka-based event streams","Audit logs","Shopping cart in e-commerce"], confusedWith:[{name:"CQRS",why:"Event Sourcing is about how state is stored. CQRS is about separating read/write models. They complement each other"}], relatedPatterns:["CQRS (often paired — events drive projections)","Observer (projections subscribe to events)","Memento (similar time-travel concept, smaller scope)"], tradeoffs:["✓ Full audit history","✓ Event-driven integration","✓ Time travel / replay","✗ Eventual consistency","✗ Schema evolution of events is hard","✗ Query complexity for current state"], starterQuestions:["Event Sourcing vs regular database?","How do you handle schema changes to old events?","Event Sourcing + CQRS — how do they fit together?"], code:`// Events — immutable records
interface DomainEvent { type: string; timestamp: Date; }
class ItemAdded   implements DomainEvent { type=“ItemAdded”;   timestamp=new Date(); constructor(public item:string){} }
class ItemRemoved implements DomainEvent { type=“ItemRemoved”; timestamp=new Date(); constructor(public item:string){} }
class OrderPlaced implements DomainEvent { type=“OrderPlaced”; timestamp=new Date(); }

// Aggregate — applies events to derive state
class Cart {
items: string[] = [];
private events: DomainEvent[] = [];

addItem(item: string) { this.apply(new ItemAdded(item)); }
placeOrder()          { this.apply(new OrderPlaced()); }

private apply(e: DomainEvent) {
this.events.push(e);    // store event
if (e instanceof ItemAdded)   this.items.push(e.item);
if (e instanceof ItemRemoved) this.items = this.items.filter(i=>i!==e.item);
}

// Rebuild state by replaying events
static fromEvents(events: DomainEvent[]): Cart {
const cart = new Cart();
events.forEach(e => cart.apply(e));
return cart;
}

getHistory() { return this.events; }
}

const cart = new Cart();
cart.addItem(“Book”); cart.addItem(“Pen”);
// Replay to new instance
const rebuilt = Cart.fromEvents(cart.getHistory());`,
},
];

// ─── SETUP WIZARD (v1 carry-forward, condensed) ───────────────────────────────
function CodeBlock({ code, color=”#38bdf8” }) {
const [copied, setCopied] = useState(false);
return (
<div style={{position:“relative”,marginTop:“0.4rem”}}>
<pre style={{background:”#070809”,border:“1px solid rgba(255,255,255,0.08)”,borderRadius:7,padding:“0.7rem 2.5rem 0.7rem 0.85rem”,fontSize:“0.79rem”,fontFamily:“JetBrains Mono,monospace”,color:”#c9d1d9”,overflowX:“auto”,margin:0,lineHeight:1.6}}>{code}</pre>
<button onClick={()=>{navigator.clipboard.writeText(code).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),1800)})}} style={{position:“absolute”,top:5,right:5,background:“transparent”,border:“1px solid rgba(255,255,255,0.1)”,borderRadius:4,padding:“1px 6px”,cursor:“pointer”,fontSize:“0.63rem”,color:copied?color:”#6b7280”,fontFamily:“JetBrains Mono,monospace”}}>{copied?“✓”:“copy”}</button>
</div>
);
}

function OllamaWizard({ model, onDone, onBack }) {
const { setProvider } = useAI();
const [step, setStep] = useState(0);
const [os, setOs] = useState(“mac”);
const [verifying, setVerifying] = useState(false);
const [status, setStatus] = useState(null);
const m = OLLAMA_MODELS.find(x=>x.id===model);
const steps=[“Install”,“CORS”,“Pull model”,“Verify”];
const installCmds={mac:“curl -fsSL https://ollama.com/install.sh | sh”,linux:“curl -fsSL https://ollama.com/install.sh | sh”,win:”# Download from https://ollama.com/download”};
const corsCmds={mac:“launchctl setenv OLLAMA_ORIGINS "*"\n# Restart Ollama from menu bar”,linux:”# Add to /etc/systemd/system/ollama.service:\nEnvironment="OLLAMA_ORIGINS=*"\nsudo systemctl daemon-reload && sudo systemctl restart ollama”,win:”# System Properties → Environment Variables\n# New: OLLAMA_ORIGINS = *\n# Restart Ollama”};

const verify = async () => {
setVerifying(true); setStatus(null);
try {
const t = await fetch(“http://localhost:11434/api/tags”);
if (!t.ok) throw new Error(“Ollama not reachable at localhost:11434”);
const td = await t.json();
if (!td.models?.find(x=>x.name.startsWith(model.split(”:”)[0])))
throw new Error(`Model "${model}" not found — run: ${m.pullCmd}`);
const c = await fetch(“http://localhost:11434/api/chat”,{method:“POST”,headers:{“Content-Type”:“application/json”},body:JSON.stringify({model,stream:false,messages:[{role:“user”,content:“Say: ready”}]})});
if (!c.ok) throw new Error(`Chat error ${c.status}`);
setStatus(“ok”);
setProvider({type:“ollama”,model,modelName:m.name});
} catch(e) { setStatus(e.message); }
setVerifying(false);
};

const stepContent = [
<div>
<p style={S.wd}>Install Ollama. It runs a local server at <code style={S.ic}>localhost:11434</code>.</p>
<div style={S.ostg}>{[“mac”,“linux”,“win”].map(o=><button key={o} onClick={()=>setOs(o)} style={{…S.osb,background:os===o?“rgba(56,189,248,0.1)”:“transparent”,borderColor:os===o?“rgba(56,189,248,0.4)”:“rgba(255,255,255,0.1)”,color:os===o?”#38bdf8”:”#6b7280”}}>{o===“mac”?“macOS”:o===“linux”?“Linux”:“Windows”}</button>)}</div>
<CodeBlock code={installCmds[os]}/>
</div>,
<div>
<p style={S.wd}>Browsers block cross-origin requests. Set <code style={S.ic}>OLLAMA_ORIGINS=*</code> before starting Ollama.</p>
<div style={S.ostg}>{[“mac”,“linux”,“win”].map(o=><button key={o} onClick={()=>setOs(o)} style={{…S.osb,background:os===o?“rgba(56,189,248,0.1)”:“transparent”,borderColor:os===o?“rgba(56,189,248,0.4)”:“rgba(255,255,255,0.1)”,color:os===o?”#38bdf8”:”#6b7280”}}>{o===“mac”?“macOS”:o===“linux”?“Linux”:“Windows”}</button>)}</div>
<CodeBlock code={corsCmds[os]}/>
<div style={{marginTop:“0.75rem”,background:“rgba(251,146,60,0.07)”,border:“1px solid rgba(251,146,60,0.25)”,borderRadius:7,padding:“0.65rem 0.85rem”}}>
<p style={{fontSize:“0.77rem”,color:”#fb923c”,lineHeight:1.6}}>⚠ Dev-only setting — don’t expose Ollama on a public network with <code style={S.ic}>ORIGINS=*</code>.</p>
</div>
</div>,
<div>
<p style={S.wd}>Pull the model. Download is one-time, cached locally. Takes 2–10 min.</p>
<div style={{background:CAT.Behavioral.bg,border:`1px solid ${CAT.Behavioral.border}`,borderRadius:8,padding:“0.75rem”,marginBottom:“0.75rem”}}>
<span style={{fontWeight:700,color:”#e8eaf0”,fontSize:“0.88rem”}}>{m.name}</span>
<span style={{fontSize:“0.65rem”,padding:“1px 6px”,borderRadius:3,background:`${m.tagColor}22`,border:`1px solid ${m.tagColor}44`,color:m.tagColor,fontFamily:“JetBrains Mono,monospace”,marginLeft:“0.5rem”}}>{m.tag}</span>
<p style={{fontSize:“0.78rem”,color:”#b0b8cc”,marginTop:“0.3rem”}}>{m.size} · Requires {m.ram} RAM</p>
</div>
<CodeBlock code={m.pullCmd}/>
</div>,
<div>
<p style={S.wd}>Verify Ollama is running, model is downloaded, and CORS is active.</p>
<button onClick={verify} disabled={verifying} style={{…S.pb,width:“100%”,justifyContent:“center”,marginBottom:“0.875rem”,opacity:verifying?0.6:1}}>
{verifying?“Checking connection…”:“Run connection test”}
</button>
{status===“ok” && <div style={{background:“rgba(52,211,153,0.08)”,border:“1px solid rgba(52,211,153,0.3)”,borderRadius:8,padding:“0.875rem”}}>
<p style={{color:”#34d399”,fontWeight:700,marginBottom:“0.25rem”}}>✓ All checks passed</p>
<p style={{fontSize:“0.82rem”,color:”#b0b8cc”}}>Ollama running · {m.name} loaded · CORS configured. Ready.</p>
</div>}
{status && status!==“ok” && <div style={{background:“rgba(251,113,133,0.07)”,border:“1px solid rgba(251,113,133,0.3)”,borderRadius:8,padding:“0.875rem”}}>
<p style={{color:”#fb7185”,fontWeight:700,marginBottom:“0.4rem”}}>✗ Check failed</p>
<p style={{fontSize:“0.79rem”,color:”#b0b8cc”,fontFamily:“JetBrains Mono,monospace”,lineHeight:1.7}}>{status}</p>
</div>}
</div>,
];

return (
<div style={{maxWidth:540,width:“100%”}}>
<div style={{display:“flex”,alignItems:“center”,marginBottom:“1.5rem”}}>
{steps.map((s,i)=>(
<div key={s} style={{display:“flex”,alignItems:“center”,flex:i<steps.length-1?1:“none”}}>
<div onClick={()=>i<step&&setStep(i)} style={{width:26,height:26,borderRadius:“50%”,flexShrink:0,display:“flex”,alignItems:“center”,justifyContent:“center”,fontSize:“0.7rem”,fontFamily:“JetBrains Mono,monospace”,fontWeight:700,background:i<step?”#34d399”:i===step?“rgba(56,189,248,0.18)”:“rgba(255,255,255,0.05)”,border:i<step?“1px solid #34d399”:i===step?“1px solid rgba(56,189,248,0.5)”:“1px solid rgba(255,255,255,0.1)”,color:i<step?”#000”:i===step?”#38bdf8”:”#4b5563”,cursor:i<step?“pointer”:“default”}}>{i<step?“✓”:i+1}</div>
{i<steps.length-1&&<div style={{flex:1,height:1,background:i<step?”#34d399”:“rgba(255,255,255,0.08)”,margin:“0 3px”}}/>}
</div>
))}
</div>
<h3 style={{fontSize:“0.95rem”,fontWeight:700,color:”#e8eaf0”,marginBottom:“0.875rem”,fontFamily:“Syne,sans-serif”}}>Step {step+1}: {steps[step]}</h3>
<div style={{minHeight:180}}>{stepContent[step]}</div>
<div style={{display:“flex”,gap:“0.5rem”,marginTop:“1.25rem”}}>
<button onClick={step===0?onBack:()=>setStep(s=>s-1)} style={S.gb}>{step===0?“← Back”:“← Prev”}</button>
<div style={{flex:1}}/>
{step<steps.length-1&&<button onClick={()=>setStep(s=>s+1)} style={S.pb}>Next →</button>}
{step===steps.length-1&&status===“ok”&&<button onClick={onDone} style={{…S.pb,background:“rgba(52,211,153,0.13)”,borderColor:“rgba(52,211,153,0.4)”,color:”#34d399”}}>Enter Pattern Atlas →</button>}
</div>
</div>
);
}

function SetupScreen({ onDone }) {
const { setProvider } = useAI();
const [mode, setMode] = useState(null);
const [selModel, setSelModel] = useState(“qwen2.5-coder:7b”);
const [inWizard, setInWizard] = useState(false);
const [key, setKey] = useState(””);
const [keyErr, setKeyErr] = useState(””);
const [keyBusy, setKeyBusy] = useState(false);

const verifyKey = async () => {
if (!key.trim()) { setKeyErr(“Enter an API key”); return; }
setKeyBusy(true); setKeyErr(””);
try {
const res = await fetch(“https://api.anthropic.com/v1/messages”,{method:“POST”,headers:{“Content-Type”:“application/json”,“x-api-key”:key.trim(),“anthropic-version”:“2023-06-01”},body:JSON.stringify({model:“claude-haiku-4-5-20251001”,max_tokens:10,messages:[{role:“user”,content:“Hi”}]})});
if (!res.ok){const e=await res.json().catch(()=>({}));throw new Error(e?.error?.message??`Error ${res.status}`);}
setProvider({type:“claude”,apiKey:key.trim()});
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
<p style={{color:”#6b7280”,marginBottom:“1.75rem”,fontSize:“0.88rem”,lineHeight:1.6}}>Choose how to power AI Q&A inside each pattern card. Key stays in session memory only.</p>
<div style={{display:“flex”,flexDirection:“column”,gap:“0.65rem”,width:“100%”}}>

```
      {/* Claude */}
      <div onClick={()=>setMode(mode==="claude"?null:"claude")} style={{...S.oc,border:`1px solid ${mode==="claude"?"rgba(56,189,248,0.5)":"rgba(255,255,255,0.08)"}`,background:mode==="claude"?"rgba(56,189,248,0.05)":"#13151a"}}>
        <div style={{display:"flex",alignItems:"center",gap:"0.7rem"}}>
          <div style={{width:34,height:34,borderRadius:7,background:"rgba(56,189,248,0.1)",border:"1px solid rgba(56,189,248,0.25)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",flexShrink:0}}>☁</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,color:"#e8eaf0",fontFamily:"Syne,sans-serif",fontSize:"0.9rem"}}>Claude API</div>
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
            <div style={{fontWeight:700,color:"#e8eaf0",fontFamily:"Syne,sans-serif",fontSize:"0.9rem"}}>Ollama — Local Model</div>
            <div style={{fontSize:"0.76rem",color:"#6b7280"}}>No API key · Full privacy · 4–8 GB RAM</div>
          </div>
          <div style={{width:16,height:16,borderRadius:"50%",border:`2px solid ${mode==="ollama"?"#34d399":"#4b5563"}`,background:mode==="ollama"?"#34d399":"transparent",flexShrink:0}}/>
        </div>
        {mode==="ollama"&&<div style={{marginTop:"0.875rem",paddingTop:"0.875rem",borderTop:"1px solid rgba(255,255,255,0.06)"}} onClick={e=>e.stopPropagation()}>
          <div style={{display:"flex",flexDirection:"column",gap:"0.45rem",marginBottom:"0.75rem"}}>
            {OLLAMA_MODELS.map(m=>(
              <div key={m.id} onClick={()=>setSelModel(m.id)} style={{padding:"0.65rem 0.75rem",borderRadius:7,cursor:"pointer",border:`1px solid ${selModel===m.id?`${m.tagColor}55`:"rgba(255,255,255,0.06)"}`,background:selModel===m.id?`${m.tagColor}0d`:"rgba(255,255,255,0.02)"}}>
                <div style={{display:"flex",alignItems:"center",gap:"0.4rem",marginBottom:"0.2rem"}}>
                  <span style={{fontWeight:700,fontSize:"0.83rem",color:"#e8eaf0",fontFamily:"Syne,sans-serif"}}>{m.name}</span>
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
          <div><div style={{fontWeight:600,color:"#6b7280",fontFamily:"Syne,sans-serif",fontSize:"0.88rem"}}>Skip for now</div>
          <div style={{fontSize:"0.75rem",color:"#4b5563"}}>Static reference · AI chat disabled</div></div>
        </div>
      </div>
    </div>
  </div>
</div>
```

);
}

// ─── SHARED STYLES ────────────────────────────────────────────────────────────
const S = {
so:  {minHeight:“100vh”,display:“flex”,alignItems:“center”,justifyContent:“center”,padding:“2rem”,background:”#0b0c10”,backgroundImage:“radial-gradient(ellipse at 30% 20%,rgba(56,189,248,0.05) 0%,transparent 50%)”},
sc:  {background:”#13151a”,border:“1px solid #1e2230”,borderRadius:14,padding:“2.25rem”,width:“100%”,maxWidth:560},
sb:  {display:“inline-block”,fontSize:“0.6rem”,letterSpacing:“3px”,color:”#38bdf8”,border:“1px solid rgba(56,189,248,0.3)”,padding:“2px 9px”,borderRadius:2,marginBottom:“0.875rem”,fontFamily:“JetBrains Mono,monospace”},
st:  {fontSize:“1.75rem”,fontWeight:800,color:”#e8eaf0”,fontFamily:“Syne,sans-serif”,marginBottom:“0.4rem”},
oc:  {borderRadius:9,padding:“0.875rem”,cursor:“pointer”,transition:“all 0.18s”},
pb:  {display:“flex”,alignItems:“center”,gap:“0.4rem”,padding:“0.45rem 1rem”,borderRadius:6,border:“1px solid rgba(56,189,248,0.4)”,background:“rgba(56,189,248,0.1)”,color:”#38bdf8”,cursor:“pointer”,fontSize:“0.8rem”,fontFamily:“Syne,sans-serif”,fontWeight:600,transition:“all 0.15s”},
gb:  {padding:“0.45rem 0.9rem”,borderRadius:6,border:“1px solid rgba(255,255,255,0.1)”,background:“transparent”,color:”#6b7280”,cursor:“pointer”,fontSize:“0.8rem”,fontFamily:“Syne,sans-serif”,fontWeight:600},
wd:  {fontSize:“0.84rem”,color:”#b0b8cc”,lineHeight:1.7,marginBottom:“0.65rem”},
ic:  {fontFamily:“JetBrains Mono,monospace”,fontSize:“0.82em”,background:“rgba(255,255,255,0.07)”,padding:“1px 5px”,borderRadius:3,color:”#a8ff78”},
ostg:{display:“flex”,gap:“0.4rem”,marginBottom:“0.55rem”},
osb: {padding:“3px 10px”,borderRadius:5,border:“1px solid”,cursor:“pointer”,fontSize:“0.73rem”,fontFamily:“Syne,sans-serif”,fontWeight:600,transition:“all 0.15s”},
};

// ─── AI CHAT ──────────────────────────────────────────────────────────────────
function AIChatPanel({ pattern }) {
const { provider, sendMessage } = useAI();
const [messages, setMessages] = useState([]);
const [input, setInput] = useState(””);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(””);
const bottomRef = useRef(null);
const c = CAT[pattern.category];

useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:“smooth”}); },[messages]);

const sys = `You are a senior software engineer expert on design patterns. The user asks about ${pattern.name} (${pattern.category}). Intent: ${pattern.what} When: ${pattern.when}. Avoid: ${pattern.whenNot} Confused with: ${(pattern.confusedWith??[]).map(x=>x.name).join(", ")||"—"} Be concise, practical. Code in markdown fences. Answer as if advising a dev team.`;

const send = useCallback(async (text) => {
const msg = text ?? input.trim();
if (!msg) return;
setInput(””); setError(””);
const msgs = […messages, {role:“user”,content:msg}];
setMessages(msgs); setLoading(true);
try {
const reply = await sendMessage(msgs, sys);
setMessages([…msgs, {role:“assistant”,content:reply}]);
} catch(e) { setError(e.message); setMessages(msgs); }
setLoading(false);
},[input, messages, sendMessage, sys]);

const renderMsg = (text) => text.split(/(`[\s\S]*?`)/g).map((p,i)=>{
if(p.startsWith(”`")){ const code=p.replace(/`\w*\n?/,””).replace(/```$/,””);
return <pre key={i} style={{background:”#070809”,border:`1px solid ${c.border}`,borderRadius:6,padding:“0.7rem”,fontSize:“0.74rem”,overflowX:“auto”,margin:“0.35rem 0”,fontFamily:“JetBrains Mono,monospace”,color:”#c9d1d9”}}>{code}</pre>;
}
return <span key={i} style={{whiteSpace:“pre-wrap”}}>{p}</span>;
});

const pLabel = !provider||provider.type===“none” ? null
: provider.type===“claude” ? {name:“Claude Haiku”,color:”#38bdf8”}
: {name:OLLAMA_MODELS.find(m=>m.id===provider.model)?.name??provider.model,color:c.accent};

if (!provider||provider.type===“none”) return (
<div style={{textAlign:“center”,padding:“2rem”,color:”#4b5563”}}>
<div style={{fontSize:“1.4rem”,marginBottom:“0.5rem”}}>⊘</div>
<p style={{fontSize:“0.84rem”}}>No AI provider configured.</p>
<p style={{fontSize:“0.76rem”,marginTop:“0.3rem”,color:”#4b5563”}}>Use “Change AI” in the header to set up Claude or Ollama.</p>
</div>
);

return (
<div style={{display:“flex”,flexDirection:“column”,minHeight:320}}>
{pLabel&&<div style={{display:“flex”,alignItems:“center”,gap:“0.4rem”,marginBottom:“0.65rem”}}>
<div style={{width:6,height:6,borderRadius:“50%”,background:pLabel.color,animation:“pulse 2s infinite”}}/>
<span style={{fontSize:“0.67rem”,color:pLabel.color,fontFamily:“JetBrains Mono,monospace”,letterSpacing:“1px”}}>POWERED BY {pLabel.name.toUpperCase()}</span>
</div>}
{messages.length===0&&<div style={{display:“flex”,flexWrap:“wrap”,gap:“0.35rem”,marginBottom:“0.65rem”}}>
{pattern.starterQuestions.map((q,i)=>(
<button key={i} onClick={()=>send(q)} style={{fontSize:“0.73rem”,padding:“4px 9px”,borderRadius:5,border:`1px solid ${c.border}`,background:c.bg,color:c.accent,cursor:“pointer”,fontFamily:“Syne,sans-serif”,transition:“all 0.15s”}}>{q}</button>
))}
</div>}
<div style={{flex:1,overflowY:“auto”,display:“flex”,flexDirection:“column”,gap:“0.55rem”,marginBottom:“0.65rem”,maxHeight:250,paddingRight:2}}>
{messages.map((m,i)=>(
<div key={i} style={{display:“flex”,gap:“0.45rem”,alignItems:“flex-start”}}>
<div style={{flexShrink:0,width:20,height:20,borderRadius:“50%”,background:m.role===“user”?“rgba(255,255,255,0.06)”:`${c.accent}20`,border:`1px solid ${m.role==="user"?"#1e2230":c.border}`,display:“flex”,alignItems:“center”,justifyContent:“center”,fontSize:“0.58rem”,color:m.role===“user”?”#6b7280”:c.accent,fontFamily:“JetBrains Mono,monospace”,marginTop:2}}>{m.role===“user”?“U”:“AI”}</div>
<div style={{background:m.role===“user”?”#1a1c24”:”#0f1117”,border:`1px solid ${m.role==="user"?"#1e2230":c.border}`,borderRadius:7,padding:“0.5rem 0.7rem”,fontSize:“0.81rem”,color:”#b0b8cc”,lineHeight:1.65,flex:1}}>{renderMsg(m.content)}</div>
</div>
))}
{loading&&<div style={{display:“flex”,gap:“0.45rem”,alignItems:“center”}}>
<div style={{width:20,height:20,borderRadius:“50%”,background:`${c.accent}20`,border:`1px solid ${c.border}`,display:“flex”,alignItems:“center”,justifyContent:“center”,fontSize:“0.58rem”,color:c.accent}}>AI</div>
<div style={{background:”#0f1117”,border:`1px solid ${c.border}`,borderRadius:7,padding:“0.5rem 0.7rem”,fontSize:“0.81rem”,color:”#6b7280”}}><span style={{animation:“pulse 1s infinite”}}>Thinking…</span></div>
</div>}
{error&&<p style={{fontSize:“0.76rem”,color:”#fb7185”,paddingLeft:“0.4rem”}}>Error: {error}</p>}
<div ref={bottomRef}/>
</div>
<div style={{display:“flex”,gap:“0.45rem”}}>
<input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key===“Enter”&&!e.shiftKey&&send()} placeholder=“Ask anything about this pattern…” style={{flex:1,background:”#0d0f14”,border:`1px solid ${c.border}`,borderRadius:6,padding:“0.48rem 0.7rem”,fontSize:“0.81rem”,color:”#e8eaf0”,outline:“none”,fontFamily:“Syne,sans-serif”}}/>
<button onClick={()=>send()} disabled={loading||!input.trim()} style={{…S.pb,borderColor:c.border,background:c.bg,color:c.accent,opacity:loading||!input.trim()?0.4:1,flexShrink:0}}>Send</button>
</div>
</div>
);
}

// ─── PATTERN CARD ─────────────────────────────────────────────────────────────
function PatternCard({ pattern, compareMode, selectedForCompare, onToggleCompare }) {
const [expanded, setExpanded] = useState(false);
const [tab, setTab] = useState(0);
const c = CAT[pattern.category];
const DiagFn = ClassDiagrams[pattern.id];
const SeqFn  = SequenceDiagrams[pattern.id];

// keyboard: 1-5 switch tabs when expanded
useEffect(()=>{
if (!expanded) return;
const handler = (e) => {
if (e.target.tagName === “INPUT”) return;
const n = parseInt(e.key);
if (n>=1 && n<=TABS.length) setTab(n-1);
if (e.key===“Escape”) setExpanded(false);
};
window.addEventListener(“keydown”, handler);
return ()=>window.removeEventListener(“keydown”, handler);
},[expanded]);

return (
<div style={{background:”#13151a”,border:`1px solid ${expanded?c.border:compareMode&&selectedForCompare?c.border:"#1e2230"}`,borderRadius:10,overflow:“hidden”,transition:“border-color 0.2s”,outline:compareMode&&selectedForCompare?`2px solid ${c.accent}`:“none”}}>
<div style={{display:“flex”,alignItems:“center”,borderLeft:`3px solid ${c.accent}`}}>
{compareMode&&<div onClick={()=>onToggleCompare(pattern.id)} style={{padding:“0 0.6rem 0 0.75rem”,cursor:“pointer”,display:“flex”,alignItems:“center”}}>
<div style={{width:16,height:16,borderRadius:3,border:`2px solid ${selectedForCompare?c.accent:"#4b5563"}`,background:selectedForCompare?c.accent:“transparent”,display:“flex”,alignItems:“center”,justifyContent:“center”,fontSize:“0.65rem”,color:”#000”,transition:“all 0.15s”}}>{selectedForCompare?“✓”:””}</div>
</div>}
<div onClick={()=>setExpanded(e=>!e)} style={{flex:1,padding:compareMode?“0.7rem 1rem 0.7rem 0”:“0.75rem 1.1rem”,cursor:“pointer”,display:“flex”,alignItems:“center”,gap:“0.7rem”,background:expanded?c.bg:“transparent”,transition:“background 0.18s”}}>
<div style={{flex:1}}>
<div style={{display:“flex”,alignItems:“center”,gap:“0.55rem”,flexWrap:“wrap”}}>
<span style={{fontWeight:700,fontSize:“0.92rem”,color:”#e8eaf0”,fontFamily:“Syne,sans-serif”}}>{pattern.name}</span>
<span style={{fontSize:“0.58rem”,padding:“2px 7px”,borderRadius:3,background:c.muted,color:c.accent,fontFamily:“JetBrains Mono,monospace”,letterSpacing:“1.5px”,textTransform:“uppercase”}}>{pattern.category}</span>
{pattern.hasSequence&&<span style={{fontSize:“0.58rem”,padding:“2px 6px”,borderRadius:3,background:“rgba(255,255,255,0.05)”,color:”#6b7280”,fontFamily:“JetBrains Mono,monospace”}}>+SEQ</span>}
</div>
<p style={{fontSize:“0.79rem”,color:”#6b7280”,marginTop:“0.18rem”,fontFamily:“Syne,sans-serif”}}>{pattern.oneliner}</p>
</div>
<div style={{width:24,height:24,borderRadius:“50%”,border:`1px solid ${c.border}`,display:“flex”,alignItems:“center”,justifyContent:“center”,color:c.accent,fontSize:“0.82rem”,flexShrink:0,transform:expanded?“rotate(45deg)”:“none”,transition:“transform 0.2s”}}>+</div>
</div>
</div>

```
  {expanded&&(
    <div style={{padding:"0 1.1rem 1.1rem"}}>
      <div style={{display:"flex",gap:"0.2rem",margin:"0.75rem 0 0.65rem",flexWrap:"wrap"}}>
        {TABS.map((t,i)=>(
          <button key={t} onClick={()=>setTab(i)} style={{fontSize:"0.71rem",padding:"3px 10px",borderRadius:5,border:`1px solid ${tab===i?c.border:"#1e2230"}`,background:tab===i?c.bg:"transparent",color:tab===i?c.accent:"#6b7280",cursor:"pointer",fontFamily:"Syne,sans-serif",fontWeight:600,transition:"all 0.15s"}}>{t} <span style={{opacity:0.4,fontSize:"0.6rem"}}>[{i+1}]</span></button>
        ))}
      </div>

      {/* Tab 0: Definition */}
      {tab===0&&(
        <div style={{display:"flex",flexDirection:"column",gap:"0.55rem"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:"0.55rem"}}>
            {[["WHAT",pattern.what],["WHY",pattern.why],["WHEN TO USE",pattern.when],["WHEN NOT",pattern.whenNot]].map(([l,t])=>(
              <div key={l} style={{background:"#0d0f14",borderRadius:7,padding:"0.8rem",border:`1px solid ${c.border}`}}>
                <div style={{fontSize:"0.57rem",fontFamily:"JetBrains Mono,monospace",color:c.accent,letterSpacing:"2px",textTransform:"uppercase",marginBottom:"0.3rem",fontWeight:700}}>{l}</div>
                <p style={{fontSize:"0.81rem",color:"#b0b8cc",lineHeight:1.65}}>{t}</p>
              </div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:"0.55rem"}}>
            <div style={{background:"#0d0f14",borderRadius:7,padding:"0.8rem",border:`1px solid ${c.border}`}}>
              <div style={{fontSize:"0.57rem",fontFamily:"JetBrains Mono,monospace",color:c.accent,letterSpacing:"2px",textTransform:"uppercase",marginBottom:"0.4rem",fontWeight:700}}>TRADEOFFS</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:"0.3rem"}}>
                {pattern.tradeoffs.map((t,i)=>(
                  <span key={i} style={{fontSize:"0.75rem",padding:"2px 7px",borderRadius:4,background:t.startsWith("✓")?"rgba(52,211,153,0.07)":"rgba(251,113,133,0.07)",border:`1px solid ${t.startsWith("✓")?"rgba(52,211,153,0.2)":"rgba(251,113,133,0.2)"}`,color:t.startsWith("✓")?"#34d399":"#fb7185"}}>{t}</span>
                ))}
              </div>
            </div>
            {pattern.confusedWith?.length>0&&<div style={{background:"#0d0f14",borderRadius:7,padding:"0.8rem",border:"1px solid rgba(251,146,60,0.2)"}}>
              <div style={{fontSize:"0.57rem",fontFamily:"JetBrains Mono,monospace",color:"#fb923c",letterSpacing:"2px",textTransform:"uppercase",marginBottom:"0.4rem",fontWeight:700}}>OFTEN CONFUSED WITH</div>
              {pattern.confusedWith.map((x,i)=>(
                <div key={i} style={{marginBottom:"0.35rem"}}>
                  <span style={{fontSize:"0.82rem",color:"#e8eaf0",fontWeight:600}}>{x.name}</span>
                  <p style={{fontSize:"0.77rem",color:"#6b7280",marginTop:"0.15rem",lineHeight:1.55}}>{x.why}</p>
                </div>
              ))}
            </div>}
            {pattern.relatedPatterns?.length>0&&<div style={{background:"#0d0f14",borderRadius:7,padding:"0.8rem",border:`1px solid ${c.border}`}}>
              <div style={{fontSize:"0.57rem",fontFamily:"JetBrains Mono,monospace",color:c.accent,letterSpacing:"2px",textTransform:"uppercase",marginBottom:"0.4rem",fontWeight:700}}>RELATED PATTERNS</div>
              {pattern.relatedPatterns.map((r,i)=>(
                <div key={i} style={{fontSize:"0.8rem",color:"#b0b8cc",paddingLeft:"0.6rem",borderLeft:`2px solid ${c.muted}`,marginBottom:"0.3rem"}}>{r}</div>
              ))}
            </div>}
          </div>
        </div>
      )}

      {/* Tab 1: Diagram */}
      {tab===1&&(
        <div>
          <div style={{display:"flex",gap:"0.4rem",marginBottom:"0.75rem",flexWrap:"wrap"}}>
            <span style={{fontSize:"0.7rem",color:"#6b7280",fontFamily:"JetBrains Mono,monospace",padding:"2px 8px",borderRadius:4,background:"rgba(255,255,255,0.04)",border:"1px solid #1e2230"}}>CLASS DIAGRAM</span>
            {SeqFn&&<span style={{fontSize:"0.7rem",color:c.accent,fontFamily:"JetBrains Mono,monospace",padding:"2px 8px",borderRadius:4,background:c.bg,border:`1px solid ${c.border}`}}>+ SEQUENCE DIAGRAM</span>}
          </div>
          {DiagFn&&<div style={{background:"#0d0f14",borderRadius:8,padding:"1rem",border:`1px solid ${c.border}`,marginBottom:"0.75rem",overflowX:"auto"}}>{DiagFn(c.accent)}</div>}
          {SeqFn&&<>
            <p style={{fontSize:"0.7rem",color:"#6b7280",fontFamily:"JetBrains Mono,monospace",marginBottom:"0.5rem"}}>SEQUENCE DIAGRAM</p>
            <div style={{background:"#0d0f14",borderRadius:8,padding:"1rem",border:`1px solid ${c.border}`,overflowX:"auto"}}>{SeqFn(c.accent)}</div>
          </>}
          <p style={{fontSize:"0.75rem",color:"#4b5563",marginTop:"0.6rem"}}>Hollow arrowhead = implements/extends · Filled = creates/uses · Dashed = dependency</p>
        </div>
      )}

      {/* Tab 2: Code */}
      {tab===2&&(
        <div>
          <p style={{fontSize:"0.69rem",color:"#4b5563",marginBottom:"0.55rem",fontFamily:"JetBrains Mono,monospace"}}>IMPLEMENTATION SKETCH — TypeScript</p>
          <pre style={{background:"#0d0f14",borderRadius:8,padding:"1rem",overflowX:"auto",fontSize:"0.77rem",lineHeight:1.75,color:"#c9d1d9",border:`1px solid ${c.border}`,fontFamily:"JetBrains Mono,monospace",margin:0}}>{pattern.code}</pre>
        </div>
      )}

      {/* Tab 3: Examples */}
      {tab===3&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:"0.55rem"}}>
          <div style={{background:"#0d0f14",borderRadius:7,padding:"0.8rem",border:`1px solid ${c.border}`}}>
            <div style={{fontSize:"0.57rem",fontFamily:"JetBrains Mono,monospace",color:c.accent,letterSpacing:"2px",textTransform:"uppercase",marginBottom:"0.4rem",fontWeight:700}}>REAL WORLD</div>
            {pattern.realWorld.map((r,i)=>(
              <div key={i} style={{display:"flex",gap:"0.35rem",alignItems:"center",fontSize:"0.81rem",color:"#b0b8cc",marginBottom:"0.28rem"}}>
                <span style={{color:c.accent,fontSize:"0.6rem",flexShrink:0}}>▸</span>{r}
              </div>
            ))}
          </div>
          <div style={{background:"#0d0f14",borderRadius:7,padding:"0.8rem",border:`1px solid ${c.border}`}}>
            <div style={{fontSize:"0.57rem",fontFamily:"JetBrains Mono,monospace",color:c.accent,letterSpacing:"2px",textTransform:"uppercase",marginBottom:"0.4rem",fontWeight:700}}>PARTICIPANTS</div>
            {pattern.participants.map((p,i)=>(
              <div key={i} style={{fontSize:"0.81rem",color:"#b0b8cc",marginBottom:"0.28rem",paddingLeft:"0.55rem",borderLeft:`2px solid ${c.muted}`}}>{p}</div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Ask AI */}
      {tab===4&&<AIChatPanel pattern={pattern}/>}
    </div>
  )}
</div>
```

);
}

// ─── COMPARE VIEW ─────────────────────────────────────────────────────────────
function CompareView({ ids, onClose }) {
const [tab, setTab] = useState(0);
const patterns = ids.map(id=>PATTERNS.find(p=>p.id===id)).filter(Boolean);
if (patterns.length<2) return null;
const [a,b] = patterns;
const ca = CAT[a.category], cb = CAT[b.category];
const fields = [
[“INTENT”,       p=>p.what],
[“USE WHEN”,     p=>p.when],
[“AVOID WHEN”,   p=>p.whenNot],
[“PARTICIPANTS”, p=>p.participants.join(”\n”)],
[“REAL WORLD”,   p=>p.realWorld.join(”\n”)],
];
return (
<div style={{position:“fixed”,inset:0,background:“rgba(0,0,0,0.88)”,zIndex:100,display:“flex”,alignItems:“flex-start”,justifyContent:“center”,padding:“2rem 1rem”,overflowY:“auto”}}>
<div style={{background:”#0f1117”,border:“1px solid #1e2230”,borderRadius:12,width:“100%”,maxWidth:900,maxHeight:“90vh”,overflowY:“auto”}}>
<div style={{display:“flex”,alignItems:“center”,padding:“1.25rem 1.5rem”,borderBottom:“1px solid #1e2230”,position:“sticky”,top:0,background:”#0f1117”,zIndex:1}}>
<h2 style={{flex:1,fontSize:“1rem”,fontWeight:700,fontFamily:“Syne,sans-serif”,color:”#e8eaf0”}}>Pattern Comparison</h2>
<button onClick={onClose} style={{background:“none”,border:“1px solid #1e2230”,borderRadius:5,color:”#6b7280”,cursor:“pointer”,padding:“3px 10px”,fontFamily:“Syne,sans-serif”,fontSize:“0.8rem”}}>✕ Close</button>
</div>
{/* Header row */}
<div style={{display:“grid”,gridTemplateColumns:“160px 1fr 1fr”,borderBottom:“1px solid #1e2230”}}>
<div style={{padding:“1rem”,borderRight:“1px solid #1e2230”}}/>
{[a,b].map((p,i)=>{
const cp = i===0?ca:cb;
return <div key={p.id} style={{padding:“1rem 1.25rem”,borderRight:i===0?“1px solid #1e2230”:0}}>
<div style={{fontWeight:800,fontSize:“1rem”,color:”#e8eaf0”,fontFamily:“Syne,sans-serif”}}>{p.name}</div>
<span style={{fontSize:“0.6rem”,padding:“2px 7px”,borderRadius:3,background:cp.muted,color:cp.accent,fontFamily:“JetBrains Mono,monospace”,letterSpacing:“1.5px”,textTransform:“uppercase”,marginTop:“0.3rem”,display:“inline-block”}}>{p.category}</span>
<p style={{fontSize:“0.78rem”,color:”#6b7280”,marginTop:“0.3rem”}}>{p.oneliner}</p>
</div>;
})}
</div>
{/* Rows */}
{fields.map(([label,fn])=>(
<div key={label} style={{display:“grid”,gridTemplateColumns:“160px 1fr 1fr”,borderBottom:“1px solid #1e2230”}}>
<div style={{padding:“0.875rem 1rem”,borderRight:“1px solid #1e2230”,display:“flex”,alignItems:“flex-start”}}>
<span style={{fontSize:“0.6rem”,fontFamily:“JetBrains Mono,monospace”,color:”#4b5563”,letterSpacing:“1.5px”,textTransform:“uppercase”,fontWeight:700,paddingTop:“2px”}}>{label}</span>
</div>
{[a,b].map((p,i)=>(
<div key={p.id} style={{padding:“0.875rem 1.25rem”,borderRight:i===0?“1px solid #1e2230”:0,fontSize:“0.81rem”,color:”#b0b8cc”,lineHeight:1.65,whiteSpace:“pre-line”}}>{fn(p)}</div>
))}
</div>
))}
{/* Tradeoffs */}
<div style={{display:“grid”,gridTemplateColumns:“160px 1fr 1fr”,borderBottom:“1px solid #1e2230”}}>
<div style={{padding:“0.875rem 1rem”,borderRight:“1px solid #1e2230”}}>
<span style={{fontSize:“0.6rem”,fontFamily:“JetBrains Mono,monospace”,color:”#4b5563”,letterSpacing:“1.5px”,textTransform:“uppercase”,fontWeight:700}}>TRADEOFFS</span>
</div>
{[a,b].map((p,i)=>(
<div key={p.id} style={{padding:“0.875rem 1.25rem”,borderRight:i===0?“1px solid #1e2230”:0,display:“flex”,flexDirection:“column”,gap:“0.3rem”}}>
{p.tradeoffs.map((t,j)=>(
<span key={j} style={{fontSize:“0.77rem”,padding:“2px 7px”,borderRadius:4,background:t.startsWith(“✓”)?“rgba(52,211,153,0.07)”:“rgba(251,113,133,0.07)”,border:`1px solid ${t.startsWith("✓")?"rgba(52,211,153,0.2)":"rgba(251,113,133,0.2)"}`,color:t.startsWith(“✓”)?”#34d399”:”#fb7185”,display:“inline-block”}}>{t}</span>
))}
</div>
))}
</div>
</div>
</div>
);
}

// ─── DECIDE HELPER ────────────────────────────────────────────────────────────
const PROBLEMS = [
{ label:“I need exactly one instance of a class”,                    patterns:[“singleton”] },
{ label:“I need to create objects without knowing their type”,        patterns:[“factory-method”,“abstract-factory”,“builder”] },
{ label:“I need to create families of related objects consistently”,  patterns:[“abstract-factory”] },
{ label:“I need to construct a complex object step-by-step”,          patterns:[“builder”] },
{ label:“I need to clone expensive objects cheaply”,                  patterns:[“prototype”] },
{ label:“I need to make incompatible interfaces work together”,       patterns:[“adapter”] },
{ label:“I need to add behavior to objects without subclassing”,      patterns:[“decorator”,“proxy”] },
{ label:“I need to represent tree / part-whole hierarchies”,          patterns:[“composite”] },
{ label:“I need to simplify a complex subsystem”,                     patterns:[“facade”] },
{ label:“I need to control or gate access to an object”,              patterns:[“proxy”] },
{ label:“I need to swap algorithms at runtime”,                       patterns:[“strategy”,“template-method”] },
{ label:“I need a fixed algorithm skeleton with variable steps”,      patterns:[“template-method”] },
{ label:“I need to notify many objects when something changes”,       patterns:[“observer”,“mediator”] },
{ label:“I need to reduce coupling between many communicating objects”,patterns:[“mediator”] },
{ label:“I need to pass a request through a handler pipeline”,        patterns:[“cor”,“decorator”] },
{ label:“I need undo/redo or request queuing”,                        patterns:[“command”] },
{ label:“I need an object to change behavior based on state”,         patterns:[“state”,“strategy”] },
{ label:“I need to separate reads from writes for scalability”,       patterns:[“cqrs”,“repository”] },
{ label:“I need a full audit trail of all changes”,                   patterns:[“event-sourcing”,“command”] },
{ label:“I need to decouple domain from data access”,                 patterns:[“repository”] },
{ label:“I need to separate UI from business logic”,                  patterns:[“mvc”] },
];

function DecideHelper({ onSelectPattern }) {
const [selected, setSelected] = useState(null);
const result = selected ? PROBLEMS.find(p=>p.label===selected) : null;
const matchedPatterns = result ? result.patterns.map(id=>PATTERNS.find(p=>p.id===id)).filter(Boolean) : [];
return (
<div style={{background:”#13151a”,border:“1px solid #1e2230”,borderRadius:10,padding:“1.25rem”,marginBottom:“1rem”}}>
<div style={{display:“flex”,alignItems:“center”,gap:“0.6rem”,marginBottom:“0.875rem”}}>
<span style={{fontSize:“0.6rem”,fontFamily:“JetBrains Mono,monospace”,letterSpacing:“2px”,color:”#fb923c”,textTransform:“uppercase”,fontWeight:700}}>DECISION HELPER</span>
<span style={{fontSize:“0.72rem”,color:”#6b7280”}}>— What problem are you solving?</span>
</div>
<div style={{display:“flex”,flexWrap:“wrap”,gap:“0.35rem”,marginBottom: selected?“0.875rem”:0}}>
{PROBLEMS.map((p,i)=>(
<button key={i} onClick={()=>setSelected(s=>s===p.label?null:p.label)} style={{fontSize:“0.77rem”,padding:“5px 10px”,borderRadius:5,border:`1px solid ${selected===p.label?"rgba(251,146,60,0.5)":"rgba(255,255,255,0.07)"}`,background:selected===p.label?“rgba(251,146,60,0.1)”:“transparent”,color:selected===p.label?”#fb923c”:”#6b7280”,cursor:“pointer”,fontFamily:“Syne,sans-serif”,transition:“all 0.15s”,textAlign:“left”}}>{p.label}</button>
))}
</div>
{matchedPatterns.length>0&&(
<div style={{paddingTop:“0.875rem”,borderTop:“1px solid #1e2230”}}>
<p style={{fontSize:“0.73rem”,color:”#4b5563”,fontFamily:“JetBrains Mono,monospace”,marginBottom:“0.5rem”}}>SUGGESTED PATTERNS</p>
<div style={{display:“flex”,gap:“0.5rem”,flexWrap:“wrap”}}>
{matchedPatterns.map(p=>{
const cp=CAT[p.category];
return <button key={p.id} onClick={()=>onSelectPattern(p.id)} style={{padding:“6px 14px”,borderRadius:6,border:`1px solid ${cp.border}`,background:cp.bg,color:cp.accent,cursor:“pointer”,fontSize:“0.82rem”,fontFamily:“Syne,sans-serif”,fontWeight:600,transition:“all 0.15s”}}>
{p.name} <span style={{fontSize:“0.68rem”,opacity:0.6,fontWeight:400}}>→ open</span>
</button>;
})}
</div>
</div>
)}
</div>
);
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const CATS = [“All”,“Creational”,“Structural”,“Behavioral”,“Architectural”];

function PatternAtlas({ onBackToLanding }) {
const { provider, setProvider } = useAI();
const [cat, setCat] = useState(“All”);
const [search, setSearch] = useState(””);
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
if (e.key===”/” && e.target.tagName!==“INPUT”) { e.preventDefault(); searchRef.current?.focus(); }
};
window.addEventListener(“keydown”, h);
return ()=>window.removeEventListener(“keydown”, h);
},[]);

const handleSelectPattern = (id) => {
setCat(“All”); setSearch(””);
setHighlightId(id);
setTimeout(()=>{
cardRefs.current[id]?.scrollIntoView({behavior:“smooth”,block:“center”});
setHighlightId(null);
}, 100);
};

const toggleCompare = (id) => {
setCompareIds(prev => prev.includes(id) ? prev.filter(x=>x!==id) : prev.length>=2 ? [prev[1],id] : […prev,id]);
};

const filtered = useMemo(()=>PATTERNS.filter(p=>{
const mc = cat===“All” || p.category===cat;
const q = search.toLowerCase();
const ms = !q || [p.name,p.oneliner,p.what,p.when,…p.realWorld].some(s=>s.toLowerCase().includes(q));
return mc && ms;
}),[cat, search]);

const provStatus = !provider||provider.type===“none”
? {label:“No AI”,color:”#4b5563”,dot:”#4b5563”}
: provider.type===“claude”
? {label:“Claude”,color:”#38bdf8”,dot:”#38bdf8”}
: {label:OLLAMA_MODELS.find(m=>m.id===provider.model)?.name??provider.model,color:”#34d399”,dot:”#34d399”};

if (showSetup) return <SetupScreen onDone={()=>setShowSetup(false)}/>;

return (
<div style={{minHeight:“100vh”,background:”#0b0c10”,color:”#e8eaf0”,fontFamily:“Syne,sans-serif”,backgroundImage:“radial-gradient(ellipse at 20% 0%,rgba(56,189,248,0.04) 0%,transparent 50%),radial-gradient(ellipse at 80% 100%,rgba(52,211,153,0.04) 0%,transparent 50%)”}}>
<style>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&display=swap'); *{box-sizing:border-box;margin:0;padding:0;} ::-webkit-scrollbar{width:5px;height:5px;}::-webkit-scrollbar-track{background:#0b0c10;}::-webkit-scrollbar-thumb{background:#1e2230;border-radius:3px;} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.35}} @keyframes glow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 0 3px rgba(56,189,248,0.3)}} input::placeholder{color:#4b5563;} input:focus{outline:none;}`}</style>

```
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
        return <button key={c} onClick={()=>setCat(c)} style={{padding:"3px 10px",borderRadius:5,border:`1px solid ${active?cc.border:"rgba(255,255,255,0.07)"}`,background:active?cc.bg:"transparent",color:active?cc.accent:"#6b7280",cursor:"pointer",fontSize:"0.76rem",fontFamily:"Syne,sans-serif",fontWeight:active?700:400,transition:"all 0.15s"}}>{c}</button>;
      })}
    </div>

    {/* Tools */}
    <div style={{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"}}>
      <button onClick={()=>setShowDecide(s=>!s)} style={{padding:"3px 10px",borderRadius:5,border:`1px solid ${showDecide?"rgba(251,146,60,0.5)":"rgba(255,255,255,0.08)"}`,background:showDecide?"rgba(251,146,60,0.1)":"transparent",color:showDecide?"#fb923c":"#6b7280",cursor:"pointer",fontSize:"0.74rem",fontFamily:"Syne,sans-serif",fontWeight:600}}>🎯 Decide</button>
      <button onClick={()=>{setCompareMode(s=>!s);setCompareIds([]);}} style={{padding:"3px 10px",borderRadius:5,border:`1px solid ${compareMode?"rgba(167,139,250,0.5)":"rgba(255,255,255,0.08)"}`,background:compareMode?"rgba(167,139,250,0.1)":"transparent",color:compareMode?"#a78bfa":"#6b7280",cursor:"pointer",fontSize:"0.74rem",fontFamily:"Syne,sans-serif",fontWeight:600}}>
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
        <input ref={searchRef} value={search} onChange={e=>setSearch(e.target.value)} placeholder='Search patterns, problems, examples… (press "/" to focus)' style={{width:"100%",background:"#13151a",border:"1px solid #1e2230",borderRadius:8,padding:"0.52rem 2rem 0.52rem 2rem",fontSize:"0.84rem",color:"#e8eaf0",fontFamily:"Syne,sans-serif",transition:"border-color 0.2s"}}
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
```

);
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
const FEATURE_CARDS = [
{
icon: “◈”,
color: “#38bdf8”,
title: “21 Patterns, Fully Documented”,
body: “Every GoF pattern plus key architectural patterns — each with a precise definition, UML class diagram, sequence diagram where it matters, TypeScript implementation sketch, real-world examples, and tradeoff analysis.”,
},
{
icon: “⬡”,
color: “#34d399”,
title: “AI Q&A — BYOK or Local”,
body: “Ask anything about any pattern. Bring your own Claude API key, or run a local model via Ollama (Qwen 2.5 Coder, DeepSeek R1, Llama 3.2) — zero data leaves your machine when using Ollama.”,
},
{
icon: “⇄”,
color: “#a78bfa”,
title: “Side-by-Side Compare”,
body: “Select any two patterns and compare them across intent, use cases, participants, and tradeoffs in a structured table. Built for architecture discussions and design reviews.”,
},
{
icon: “🎯”,
color: “#fb923c”,
title: “Decision Helper”,
body: “Describe your problem — ‘I need to clone expensive objects’ or ‘I need to reduce coupling between many objects’ — and get pattern recommendations with one-click navigation.”,
},
{
icon: “◫”,
color: “#38bdf8”,
title: “UML Diagrams Inline”,
body: “Every pattern ships with a hand-authored SVG class diagram. Sequence diagrams are included for patterns where the interaction flow is the key insight — Factory Method, CoR, Observer, Mediator, and more.”,
},
{
icon: “⌨”,
color: “#34d399”,
title: “Keyboard-First Navigation”,
body: “Press / to search from anywhere. Use 1–5 to switch tabs inside an open card. Esc to collapse. Designed to stay out of your way when you just need a quick answer.”,
},
];

const WHO_CARDS = [
{
role: “Junior / Mid Engineers”,
color: “#38bdf8”,
points: [
“Learn what each pattern actually solves — not just its structure”,
“Understand when NOT to use a pattern (just as important)”,
“Ask the AI to explain diagrams or generate examples in your language”,
“Use it as a study aid alongside any course or book”,
],
},
{
role: “Senior Engineers & Tech Leads”,
color: “#a78bfa”,
points: [
“Quick reference during architecture discussions and code reviews”,
“Compare two patterns side-by-side before a team decision”,
“Explain a pattern choice to stakeholders with the Decision Helper”,
“Use the ‘confused with’ section to head off common misapplications”,
],
},
{
role: “Engineering Teams”,
color: “#34d399”,
points: [
“Shared reference during design sessions — open on a shared screen”,
“Onboard new team members with a consistent, opinionated reference”,
“Run Ollama locally for air-gapped or privacy-sensitive environments”,
“The compare view is built specifically for team alignment discussions”,
],
},
];

const PATTERN_PREVIEW = [
{ name:“Singleton”,       cat:“Creational”,    color:”#38bdf8” },
{ name:“Abstract Factory”,cat:“Creational”,    color:”#38bdf8” },
{ name:“Builder”,         cat:“Creational”,    color:”#38bdf8” },
{ name:“Prototype”,       cat:“Creational”,    color:”#38bdf8” },
{ name:“Adapter”,         cat:“Structural”,    color:”#a78bfa” },
{ name:“Decorator”,       cat:“Structural”,    color:”#a78bfa” },
{ name:“Composite”,       cat:“Structural”,    color:”#a78bfa” },
{ name:“Facade”,          cat:“Structural”,    color:”#a78bfa” },
{ name:“Proxy”,           cat:“Structural”,    color:”#a78bfa” },
{ name:“Strategy”,        cat:“Behavioral”,    color:”#34d399” },
{ name:“Observer”,        cat:“Behavioral”,    color:”#34d399” },
{ name:“Chain of Resp.”,  cat:“Behavioral”,    color:”#34d399” },
{ name:“Command”,         cat:“Behavioral”,    color:”#34d399” },
{ name:“State”,           cat:“Behavioral”,    color:”#34d399” },
{ name:“Mediator”,        cat:“Behavioral”,    color:”#34d399” },
{ name:“Template Method”, cat:“Behavioral”,    color:”#34d399” },
{ name:“MVC”,             cat:“Architectural”, color:”#fb923c” },
{ name:“Repository”,      cat:“Architectural”, color:”#fb923c” },
{ name:“CQRS”,            cat:“Architectural”, color:”#fb923c” },
{ name:“Event Sourcing”,  cat:“Architectural”, color:”#fb923c” },
{ name:“Factory Method”,  cat:“Creational”,    color:”#38bdf8” },
];

function LandingPage({ onEnter }) {
const [hovered, setHovered] = useState(null);

return (
<div style={{
minHeight:“100vh”, background:”#0b0c10”, color:”#e8eaf0”,
fontFamily:“Syne,sans-serif”, overflowX:“hidden”,
}}>
<style>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&display=swap'); *{box-sizing:border-box;margin:0;padding:0;} ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:#0b0c10;}::-webkit-scrollbar-thumb{background:#1e2230;border-radius:3px;} @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}} @keyframes glow{0%,100%{opacity:0.5}50%{opacity:1}}`}</style>

```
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
      <a href="https://github.com" target="_blank" rel="noreferrer" style={{fontSize:"0.78rem",color:"#6b7280",textDecoration:"none",fontFamily:"JetBrains Mono,monospace",transition:"color 0.2s"}}
        onMouseEnter={e=>e.target.style.color="#e8eaf0"} onMouseLeave={e=>e.target.style.color="#6b7280"}>
        GitHub
      </a>
      <button onClick={onEnter} style={{
        padding:"6px 18px", borderRadius:7,
        border:"1px solid rgba(56,189,248,0.4)",
        background:"rgba(56,189,248,0.1)", color:"#38bdf8",
        cursor:"pointer", fontSize:"0.82rem",
        fontFamily:"Syne,sans-serif", fontWeight:700,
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
    {/* eyebrow */}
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
        fontFamily:"Syne,sans-serif", fontWeight:700,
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
        fontFamily:"Syne,sans-serif", fontWeight:600,
        transition:"all 0.2s",
      }}
        onMouseEnter={e=>{e.target.style.color="#e8eaf0";e.target.style.borderColor="#4b5563"}}
        onMouseLeave={e=>{e.target.style.color="#6b7280";e.target.style.borderColor="#1e2230"}}
      >
        No account needed
      </button>
    </div>

    {/* stat row */}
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
          <h3 style={{fontSize:"0.95rem",fontWeight:700,color:"#e8eaf0",marginBottom:"0.5rem",fontFamily:"Syne,sans-serif"}}>{f.title}</h3>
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
        fontFamily:"Syne,sans-serif",fontWeight:700,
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
```

);
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
// screen: “landing” | “setup” | “atlas”
const [screen, setScreen] = useState(“landing”);

return (
<AIProvider>
{screen === “landing” && (
<LandingPage onEnter={() => setScreen(“setup”)} />
)}
{screen === “setup” && (
<SetupScreen onDone={() => setScreen(“atlas”)} />
)}
{screen === “atlas” && (
<PatternAtlas onBackToLanding={() => setScreen(“landing”)} />
)}
</AIProvider>
);
}
