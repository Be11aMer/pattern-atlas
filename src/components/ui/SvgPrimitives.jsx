import { useRef } from 'react';

export function UMLBox({ x, y, w=140, name, stereo, fields=[], methods=[], color }) {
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
      {stereo && <text x={x+w/2} y={cy+12} fill={color} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono,monospace" opacity={0.75} paintOrder="stroke" stroke="#0d0f14" strokeWidth={3} strokeLinejoin="round">«{stereo}»</text>}
      {(cy += stereoH+16) && null}
      <text x={x+w/2} y={cy} fill={color} fontSize={10.5} textAnchor="middle" fontFamily="JetBrains Mono,monospace" fontWeight={700} paintOrder="stroke" stroke="#0d0f14" strokeWidth={3} strokeLinejoin="round">{name}</text>
      {cy += 8}
      {fields.length>0 && <>
        <line x1={x} y1={cy} x2={x+w} y2={cy} stroke={color} strokeWidth={0.8} strokeOpacity={0.35}/>
        {fields.map((f,i)=>(cy+=lh) && <text key={i} x={x+pad} y={cy-3} fill="#7a8499" fontSize={9} fontFamily="JetBrains Mono,monospace" paintOrder="stroke" stroke="#0d0f14" strokeWidth={3} strokeLinejoin="round">{f}</text>)}
        {(cy+=4) && null}
      </>}
      {methods.length>0 && <>
        <line x1={x} y1={cy} x2={x+w} y2={cy} stroke={color} strokeWidth={0.8} strokeOpacity={0.35}/>
        {methods.map((m,i)=>(cy+=lh) && <text key={i} x={x+pad} y={cy-3} fill="#b0b8cc" fontSize={9} fontFamily="JetBrains Mono,monospace" paintOrder="stroke" stroke="#0d0f14" strokeWidth={3} strokeLinejoin="round">{m}</text>)}
      </>}
    </g>
  );
}

export function Arr({ x1,y1,x2,y2,color="#6b7280",dashed=false,hollow=false,label="",labelDy=-7,triangle=false }) {
  const id = useRef(`a${Math.random().toString(36).slice(2,7)}`).current;
  const fill = hollow||triangle ? "none" : color;
  const pts = triangle ? "0,0 10,5 0,10" : "0,0 9,4.5 0,9";
  return (
    <g>
      <defs><marker id={id} markerWidth={10} markerHeight={10} refX={9} refY={4.5} orient="auto">
        <polygon points={pts} fill={fill} stroke={color} strokeWidth={1.2}/>
      </marker></defs>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.4} strokeDasharray={dashed?"5,3":"none"} markerEnd={`url(#${id})`}/>
      {label && <text x={(x1+x2)/2} y={(y1+y2)/2+labelDy} fill={color} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono,monospace" paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round">{label}</text>}
    </g>
  );
}

export function Lifeline({ x, y0, y1, name, color }) {
  const bw = Math.max(80, name.length*7.5+20), bh=28;
  return (
    <g>
      <rect x={x-bw/2} y={y0} width={bw} height={bh} rx={3} fill="#0d0f14" stroke={color} strokeWidth={1.4}/>
      <text x={x} y={y0+18} fill={color} fontSize={10} textAnchor="middle" fontFamily="JetBrains Mono,monospace" fontWeight={600} paintOrder="stroke" stroke="#0d0f14" strokeWidth={3} strokeLinejoin="round">{name}</text>
      <line x1={x} y1={y0+bh} x2={x} y2={y1} stroke={color} strokeWidth={1} strokeDasharray="5,3" opacity={0.4}/>
    </g>
  );
}

export function ActBar({ x, y, h, color }) {
  return <rect x={x-6} y={y} width={12} height={h} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.2} rx={1}/>;
}

export function SeqArr({ x1,y1,x2,y2,label="",ret=false,color="#a8ff78" }) {
  const id = useRef(`s${Math.random().toString(36).slice(2,7)}`).current;
  const [fx,tx] = x1<x2 ? [x1,x2-9] : [x1,x2+9];
  const fill = ret ? "none" : color;
  const orient = x1<x2 ? "auto" : "auto-start-reverse";
  return (
    <g>
      <defs><marker id={id} markerWidth={9} markerHeight={9} refX={8} refY={4.5} orient={orient}>
        <polygon points="0,0 9,4.5 0,9" fill={fill} stroke={color} strokeWidth={1.2}/>
      </marker></defs>
      <line x1={fx} y1={y1} x2={tx} y2={y2} stroke={color} strokeWidth={1.5} strokeDasharray={ret?"5,3":"none"} markerEnd={`url(#${id})`}/>
      {label && <text x={(x1+x2)/2} y={Math.min(y1,y2)-5} fill={color} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono,monospace" paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round">{label}</text>}
    </g>
  );
}
