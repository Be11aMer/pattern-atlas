import { Lifeline, ActBar, SeqArr } from '../ui/SvgPrimitives';

export const SequenceDiagrams = {
  "abstract-factory": (c) => (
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
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={95}  fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">1</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={125} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">2</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={210} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">3</text>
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
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={95}  fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">1</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={160} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">2</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={220} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">3</text>
    </svg>
  ),
  "template-method": (c) => (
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
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={128} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">2</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={178} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace">3</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={280} y={108} fill="#6b7280" fontSize={8} fontFamily="JetBrains Mono,monospace" fontStyle="italic">fixed skeleton in AbstractClass</text>
    </svg>
  ),
  "factory-method": (c) => (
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
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={95}  fill="#6b7280" fontSize={8.5} fontFamily="JetBrains Mono,monospace">1</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={125} fill="#6b7280" fontSize={8.5} fontFamily="JetBrains Mono,monospace">2</text>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={15} y={180} fill="#6b7280" fontSize={8.5} fontFamily="JetBrains Mono,monospace">3</text>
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
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={42} y={142} fill="#f59e0b" fontSize={9} fontFamily="JetBrains Mono,monospace">alt [sev{">"}1]</text>
      <rect x={205} y={190} width={360} height={65} rx={3} fill="none" stroke="#ff6b35" strokeWidth={1.2}/>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={212} y={202} fill="#ff6b35" fontSize={9} fontFamily="JetBrains Mono,monospace">opt [sev{">"}2]</text>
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
