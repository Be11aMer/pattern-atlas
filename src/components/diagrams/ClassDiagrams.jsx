import { UMLBox, Arr } from '../ui/SvgPrimitives';

export const ClassDiagrams = {
  singleton: (c) => (
    <svg viewBox="0 0 300 140" width="100%" style={{maxWidth:300}}>
      <UMLBox x={60} y={10} w={180} name="Singleton" color={c} fields={["-instance: Singleton"]} methods={["-Singleton()  // private","+getInstance(): Singleton","+operation(): void"]}/>
      <path d="M 240 55 C 270 55 270 28 240 28" fill="none" stroke={c} strokeWidth={1.4}/>
      <polygon points="240,24 233,28 240,32" fill={c}/>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={275} y={44} fill={c} fontSize={8.5} fontFamily="JetBrains Mono,monospace">self</text>
    </svg>
  ),
  "factory-method": (c) => (
    <svg viewBox="0 0 520 230" width="100%" style={{maxWidth:520}}>
      <UMLBox x={10}  y={10}  w={130} name="Button"       stereo="interface" color={c} methods={["+render()","+onClick()"]}/>
      <UMLBox x={10}  y={140} w={130} name="WinButton"    color={c} methods={["+render()","+onClick()"]}/>
      <UMLBox x={155} y={140} w={130} name="MacButton"    color={c} methods={["+render()","+onClick()"]}/>
      <UMLBox x={300} y={10}  w={130} name="Dialog"       stereo="abstract" color={c} methods={["+createButton(): Button","+render()"]}/>
      <UMLBox x={300} y={140} w={100} name="WinDialog"    color={c} methods={["+createButton()"]}/>
      <UMLBox x={410} y={140} w={100} name="MacDialog"    color={c} methods={["+createButton()"]}/>
      <Arr x1={75}  y1={140} x2={75}  y2={88}  color={c} hollow label="implements"/>
      <Arr x1={220} y1={140} x2={110} y2={88}  color={c} hollow/>
      <Arr x1={350} y1={140} x2={365} y2={88}  color={c} hollow label="extends"/>
      <Arr x1={460} y1={140} x2={425} y2={88}  color={c} hollow/>
      <Arr x1={365} y1={55}  x2={145} y2={50}  color={c} dashed label="«creates»" labelDy={-8}/>
    </svg>
  ),
  builder: (c) => (
    <svg viewBox="0 0 480 200" width="100%" style={{maxWidth:480}}>
      <UMLBox x={10}  y={20}  w={120} name="Builder"   stereo="interface" color={c} methods={["+buildA()","+buildB()","+getResult()"]}/>
      <UMLBox x={150} y={20}  w={140} name="ConcreteBuilder" color={c} methods={["+buildA()","+buildB()","+getResult(): Product"]}/>
      <UMLBox x={310} y={20}  w={110} name="Director"  color={c} methods={["+construct()"]} fields={["-builder: Builder"]}/>
      <UMLBox x={150} y={150} w={140} name="Product"   color={c} fields={["+partA","+partB"]}/>
      <Arr x1={150} y1={60} x2={130} y2={60} color={c} hollow label="implements"/>
      <Arr x1={310} y1={50} x2={290} y2={50} color={c} dashed label="uses"/>
      <Arr x1={220} y1={110} x2={220} y2={150} color={c} dashed label="«creates»"/>
    </svg>
  ),
  adapter: (c) => (
    <svg viewBox="0 0 460 170" width="100%" style={{maxWidth:460}}>
      <UMLBox x={10}  y={40}  w={110} name="Target"   stereo="interface" color={c} methods={["+request()"]}/>
      <UMLBox x={170} y={10}  w={140} name="Adapter"  color={c} fields={["-adaptee: Adaptee"]} methods={["+request()"]}/>
      <UMLBox x={330} y={40}  w={120} name="Adaptee"  color={c} methods={["+specificRequest()"]}/>
      <UMLBox x={10}  y={120} w={110} name="Client"   color={c}/>
      <Arr x1={170} y1={62} x2={120} y2={72} color={c} hollow label="implements"/>
      <Arr x1={310} y1={62} x2={330} y2={68} color={c} dashed label="wraps"/>
      <Arr x1={65}  y1={120} x2={65}  y2={95} color={c} dashed label="uses"/>
    </svg>
  ),
  decorator: (c) => (
    <svg viewBox="0 0 460 200" width="100%" style={{maxWidth:460}}>
      <UMLBox x={150} y={10}  w={140} name="Component"    stereo="interface" color={c} methods={["+operation()"]}/>
      <UMLBox x={10}  y={130} w={130} name="Concrete"     color={c} methods={["+operation()"]}/>
      <UMLBox x={160} y={130} w={140} name="Decorator"    stereo="abstract" color={c} fields={["-wrappee: Component"]} methods={["+operation()"]}/>
      <UMLBox x={320} y={130} w={130} name="ConcreteDecorator" color={c} methods={["+operation()","+extra()"]}/>
      <Arr x1={75}  y1={130} x2={200} y2={88}  color={c} hollow label="implements"/>
      <Arr x1={230} y1={130} x2={230} y2={88}  color={c} hollow/>
      <Arr x1={385} y1={130} x2={300} y2={165} color={c} hollow label="extends"/>
      <path d="M 230 150 C 145 150 145 35 215 35" fill="none" stroke={c} strokeWidth={1.3} strokeDasharray="4,2"/>
      <polygon points="215,31 208,35 215,39" fill={c}/>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={120} y={105} fill={c} fontSize={8} fontFamily="JetBrains Mono,monospace">wraps</text>
    </svg>
  ),
  facade: (c) => (
    <svg viewBox="0 0 460 190" width="100%" style={{maxWidth:460}}>
      <UMLBox x={10}  y={70}  w={90}  name="Client"   color={c}/>
      <UMLBox x={140} y={70}  w={110} name="Facade"   color={c} methods={["+operation()"]}/>
      <UMLBox x={300} y={10}  w={130} name="SubSystemA" color={c} methods={["+doA()"]}/>
      <UMLBox x={300} y={80}  w={130} name="SubSystemB" color={c} methods={["+doB()"]}/>
      <UMLBox x={300} y={150} w={130} name="SubSystemC" color={c} methods={["+doC()"]}/>
      <Arr x1={100} y1={100} x2={140} y2={100} color={c} dashed label="uses"/>
      <Arr x1={250} y1={90}  x2={300} y2={40}  color={c} dashed/>
      <Arr x1={250} y1={100} x2={300} y2={110} color={c} dashed/>
      <Arr x1={250} y1={110} x2={300} y2={170} color={c} dashed/>
    </svg>
  ),
  proxy: (c) => (
    <svg viewBox="0 0 420 160" width="100%" style={{maxWidth:420}}>
      <UMLBox x={10}  y={50}  w={110} name="Subject"     stereo="interface" color={c} methods={["+request()"]}/>
      <UMLBox x={160} y={10}  w={120} name="Proxy"       color={c} fields={["-real: RealSubject"]} methods={["+request()"]}/>
      <UMLBox x={160} y={110} w={120} name="RealSubject" color={c} methods={["+request()"]}/>
      <Arr x1={160} y1={50} x2={120} y2={80} color={c} hollow label="implements"/>
      <Arr x1={220} y1={80} x2={220} y2={110} color={c} dashed label="wraps"/>
      <Arr x1={160} y1={140} x2={120} y2={100} color={c} hollow/>
    </svg>
  ),
  strategy: (c) => (
    <svg viewBox="0 0 440 160" width="100%" style={{maxWidth:440}}>
      <UMLBox x={10}  y={50}  w={130} name="Context"    color={c} fields={["-strategy: Strategy"]} methods={["+doWork()","+setStrategy()"]}/>
      <UMLBox x={190} y={10}  w={130} name="Strategy"   stereo="interface" color={c} methods={["+execute(data)"]}/>
      <UMLBox x={140} y={110} w={120} name="ConcreteA"  color={c} methods={["+execute(data)"]}/>
      <UMLBox x={275} y={110} w={120} name="ConcreteB"  color={c} methods={["+execute(data)"]}/>
      <Arr x1={140} y1={80} x2={115} y2={80} color={c} dashed label="uses"/>
      <Arr x1={200} y1={110} x2={230} y2={78} color={c} hollow label="implements"/>
      <Arr x1={335} y1={110} x2={300} y2={78} color={c} hollow/>
    </svg>
  ),
  observer: (c) => (
    <svg viewBox="0 0 480 190" width="100%" style={{maxWidth:480}}>
      <UMLBox x={10}  y={10}  w={160} name="Subject"         stereo="interface" color={c} methods={["+subscribe(o)","+unsubscribe(o)","+notify()"]}/>
      <UMLBox x={10}  y={130} w={160} name="ConcreteSubject" color={c} fields={["-state"]} methods={["+getState()","+setState()"]}/>
      <UMLBox x={260} y={10}  w={130} name="Observer"        stereo="interface" color={c} methods={["+update()"]}/>
      <UMLBox x={260} y={130} w={140} name="ConcreteObserver" color={c} methods={["+update()"]}/>
      <Arr x1={85}  y1={130} x2={85}  y2={90}  color={c} hollow label="extends"/>
      <Arr x1={325} y1={130} x2={325} y2={78}  color={c} hollow label="implements"/>
      <Arr x1={170} y1={50}  x2={260} y2={50}  color={c} dashed label="notifies"/>
    </svg>
  ),
  cor: (c) => (
    <svg viewBox="0 0 440 170" width="100%" style={{maxWidth:440}}>
      <UMLBox x={10}  y={10}  w={140} name="Handler"    stereo="abstract" color={c} fields={["-next: Handler"]} methods={["+handle(req)","+setNext(h)"]}/>
      <UMLBox x={10}  y={130} w={130} name="ConcreteH1" color={c} methods={["+handle(req)"]}/>
      <UMLBox x={155} y={130} w={130} name="ConcreteH2" color={c} methods={["+handle(req)"]}/>
      <UMLBox x={300} y={130} w={130} name="ConcreteH3" color={c} methods={["+handle(req)"]}/>
      <Arr x1={75}  y1={130} x2={75}  y2={90}  color={c} hollow label="extends"/>
      <Arr x1={220} y1={130} x2={105} y2={88}  color={c} hollow/>
      <Arr x1={365} y1={130} x2={130} y2={85}  color={c} hollow/>
      <path d="M 150 40 C 190 40 190 20 150 20" fill="none" stroke={c} strokeWidth={1.3}/>
      <polygon points="150,16 143,20 150,24" fill={c}/>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={195} y={33} fill={c} fontSize={8.5} fontFamily="JetBrains Mono,monospace">next</text>
    </svg>
  ),
  command: (c) => (
    <svg viewBox="0 0 480 190" width="100%" style={{maxWidth:480}}>
      <UMLBox x={10}  y={10}  w={110} name="Invoker"  color={c} fields={["-history: Cmd[]"]} methods={["+run(cmd)","+undo()"]}/>
      <UMLBox x={170} y={10}  w={120} name="Command"  stereo="interface" color={c} methods={["+execute()","+undo()"]}/>
      <UMLBox x={170} y={120} w={130} name="ConcreteCmd" color={c} fields={["-receiver: Rcv"]} methods={["+execute()","+undo()"]}/>
      <UMLBox x={340} y={10}  w={120} name="Receiver" color={c} methods={["+action()"]}/>
      <Arr x1={120} y1={50} x2={170} y2={50} color={c} dashed label="creates"/>
      <Arr x1={235} y1={120} x2={235} y2={78} color={c} hollow label="implements"/>
      <Arr x1={300} y1={155} x2={400} y2={78} color={c} dashed label="calls"/>
    </svg>
  ),
  state: (c) => (
    <svg viewBox="0 0 440 170" width="100%" style={{maxWidth:440}}>
      <UMLBox x={10}  y={50}  w={130} name="Context" color={c} fields={["-state: State"]} methods={["+request()","+setState()"]}/>
      <UMLBox x={200} y={10}  w={120} name="State"   stereo="interface" color={c} methods={["+handle(ctx)"]}/>
      <UMLBox x={145} y={115} w={120} name="StateA"  color={c} methods={["+handle(ctx)"]}/>
      <UMLBox x={275} y={115} w={120} name="StateB"  color={c} methods={["+handle(ctx)"]}/>
      <Arr x1={140} y1={85}  x2={230} y2={68}  color={c} dashed label="delegates"/>
      <Arr x1={205} y1={115} x2={240} y2={78}  color={c} hollow label="implements"/>
      <Arr x1={335} y1={115} x2={300} y2={78}  color={c} hollow/>
    </svg>
  ),
  "abstract-factory": (c) => (
    <svg viewBox="0 0 560 250" width="100%" style={{maxWidth:560}}>
      <UMLBox x={10}  y={20}  w={150} name="AbstractFactory" stereo="interface" color={c} methods={["+createButton(): Btn","+createCheckbox(): Chk"]}/>
      <UMLBox x={10}  y={160} w={150} name="WinFactory"  color={c} methods={["+createButton()","+createCheckbox()"]}/>
      <UMLBox x={175} y={160} w={150} name="MacFactory"  color={c} methods={["+createButton()","+createCheckbox()"]}/>
      <UMLBox x={360} y={20}  w={110} name="Button"      stereo="interface" color={c} methods={["+render()"]}/>
      <UMLBox x={360} y={130} w={110} name="WinButton"   color={c} methods={["+render()"]}/>
      <UMLBox x={480} y={130} w={70}  name="MacButton"   color={c} methods={["+render()"]}/>
      <Arr x1={85}  y1={160} x2={85}  y2={100} color={c} hollow label="implements"/>
      <Arr x1={250} y1={160} x2={130} y2={100} color={c} hollow/>
      <Arr x1={415} y1={130} x2={415} y2={78}  color={c} hollow label="implements"/>
      <Arr x1={515} y1={130} x2={455} y2={78}  color={c} hollow/>
      <Arr x1={160} y1={190} x2={360} y2={75}  color={c} dashed label="«creates»" labelDy={-8}/>
    </svg>
  ),
  prototype: (c) => (
    <svg viewBox="0 0 380 170" width="100%" style={{maxWidth:380}}>
      <UMLBox x={110} y={10}  w={150} name="Prototype"    stereo="interface" color={c} methods={["+clone(): Prototype"]}/>
      <UMLBox x={10}  y={120} w={140} name="ConcreteProtoA" color={c} fields={["-field1"]} methods={["+clone()"]}/>
      <UMLBox x={165} y={120} w={140} name="ConcreteProtoB" color={c} fields={["-field2"]} methods={["+clone()"]}/>
      <Arr x1={80}  y1={120} x2={160} y2={78} color={c} hollow label="implements"/>
      <Arr x1={235} y1={120} x2={215} y2={78} color={c} hollow/>
      <path d="M 150 148 C 95 148 95 30 155 30" fill="none" stroke={c} strokeWidth={1.3} strokeDasharray="4,2"/>
      <polygon points="155,26 148,30 155,34" fill={c}/>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={60} y={100} fill={c} fontSize={8} fontFamily="JetBrains Mono,monospace">self-copy</text>
    </svg>
  ),
  composite: (c) => (
    <svg viewBox="0 0 440 200" width="100%" style={{maxWidth:440}}>
      <UMLBox x={140} y={10}  w={150} name="Component"  stereo="abstract" color={c} methods={["+operation()","+add(c)","+remove(c)"]}/>
      <UMLBox x={20}  y={140} w={130} name="Leaf"       color={c} methods={["+operation()"]}/>
      <UMLBox x={170} y={140} w={150} name="Composite"  color={c} fields={["-children: Component[]"]} methods={["+operation()","+add(c)","+remove(c)"]}/>
      <Arr x1={85}  y1={140} x2={185} y2={88}  color={c} hollow label="extends"/>
      <Arr x1={245} y1={140} x2={220} y2={88}  color={c} hollow/>
      <path d="M 245 162 C 340 162 340 40 295 40" fill="none" stroke={c} strokeWidth={1.3} strokeDasharray="4,2"/>
      <polygon points="295,36 288,40 295,44" fill={c}/>
      <text paintOrder="stroke" stroke="#0b0c10" strokeWidth={3} strokeLinejoin="round" x={345} y={105} fill={c} fontSize={8} fontFamily="JetBrains Mono,monospace">children</text>
    </svg>
  ),
  mediator: (c) => (
    <svg viewBox="0 0 460 200" width="100%" style={{maxWidth:460}}>
      <UMLBox x={160} y={10}  w={140} name="Mediator"    stereo="interface" color={c} methods={["+notify(sender,evt)"]}/>
      <UMLBox x={160} y={130} w={150} name="ConcreteMediator" color={c} fields={["-compA","-compB"]} methods={["+notify(sender,evt)"]}/>
      <UMLBox x={10}  y={80}  w={120} name="ComponentA"  color={c} fields={["-m: Mediator"]} methods={["+doA()"]}/>
      <UMLBox x={330} y={80}  w={120} name="ComponentB"  color={c} fields={["-m: Mediator"]} methods={["+doB()"]}/>
      <Arr x1={235} y1={130} x2={235} y2={78}  color={c} hollow label="implements"/>
      <Arr x1={130} y1={110} x2={160} y2={70}  color={c} dashed label="notifies"/>
      <Arr x1={330} y1={110} x2={300} y2={70}  color={c} dashed/>
      <Arr x1={310} y1={155} x2={310} y2={115} color={c} dashed label="coordinates"/>
    </svg>
  ),
  "template-method": (c) => (
    <svg viewBox="0 0 380 200" width="100%" style={{maxWidth:380}}>
      <UMLBox x={90}  y={10}  w={200} name="AbstractClass" stereo="abstract" color={c} methods={["+templateMethod()  // final","+step1()  // abstract","+step2()  // abstract","+hook()   // optional"]}/>
      <UMLBox x={20}  y={155} w={155} name="ConcreteClassA" color={c} methods={["+step1()","+step2()"]}/>
      <UMLBox x={195} y={155} w={155} name="ConcreteClassB" color={c} methods={["+step1()","+step2()","+hook()"]}/>
      <Arr x1={97}  y1={155} x2={160} y2={120} color={c} hollow label="extends"/>
      <Arr x1={272} y1={155} x2={230} y2={120} color={c} hollow/>
    </svg>
  ),
  mvc: (c) => (
    <svg viewBox="0 0 460 200" width="100%" style={{maxWidth:460}}>
      <UMLBox x={10}  y={70}  w={120} name="Model"      color={c} methods={["+getData()","+setData()","+notify()"]}/>
      <UMLBox x={170} y={10}  w={120} name="View"       color={c} methods={["+render()","+getUserInput()"]}/>
      <UMLBox x={170} y={130} w={120} name="Controller" color={c} methods={["+handleInput()","+updateModel()"]}/>
      <Arr x1={170} y1={45}  x2={130} y2={90}  color={c} dashed label="observes"/>
      <Arr x1={215} y1={130} x2={180} y2={100} color={c} dashed label="updates"/>
      <Arr x1={290} y1={155} x2={290} y2={78}  color={c} dashed label="reads"/>
      <Arr x1={170} y1={160} x2={130} y2={110} color={c} dashed/>
    </svg>
  ),
  repository: (c) => (
    <svg viewBox="0 0 460 190" width="100%" style={{maxWidth:460}}>
      <UMLBox x={10}  y={70}  w={110} name="Service"      color={c} methods={["+doWork()"]}/>
      <UMLBox x={180} y={10}  w={145} name="IRepository"  stereo="interface" color={c} methods={["+findById(id)","+save(entity)","+delete(id)"]}/>
      <UMLBox x={180} y={130} w={145} name="SqlRepository" color={c} methods={["+findById(id)","+save(entity)","+delete(id)"]}/>
      <UMLBox x={340} y={130} w={110} name="Entity"       color={c} fields={["+id","+data"]}/>
      <Arr x1={120} y1={100} x2={180} y2={70}  color={c} dashed label="uses"/>
      <Arr x1={252} y1={130} x2={252} y2={88}  color={c} hollow label="implements"/>
      <Arr x1={325} y1={165} x2={340} y2={165} color={c} dashed label="manages"/>
    </svg>
  ),
  cqrs: (c) => (
    <svg viewBox="0 0 500 210" width="100%" style={{maxWidth:500}}>
      <UMLBox x={10}  y={80}  w={110} name="Client"      color={c}/>
      <UMLBox x={170} y={20}  w={130} name="CommandBus"  color={c} methods={["+dispatch(cmd)"]}/>
      <UMLBox x={170} y={130} w={130} name="QueryBus"    color={c} methods={["+execute(query)"]}/>
      <UMLBox x={360} y={20}  w={130} name="WriteModel"  color={c} methods={["+handle(cmd)"]}/>
      <UMLBox x={360} y={130} w={130} name="ReadModel"   color={c} methods={["+handle(query)"]}/>
      <Arr x1={120} y1={88}  x2={170} y2={65}  color={c} dashed label="commands"/>
      <Arr x1={120} y1={110} x2={170} y2={155} color={c} dashed label="queries"/>
      <Arr x1={300} y1={55}  x2={360} y2={55}  color={c} dashed/>
      <Arr x1={300} y1={165} x2={360} y2={165} color={c} dashed/>
    </svg>
  ),
  "event-sourcing": (c) => (
    <svg viewBox="0 0 500 200" width="100%" style={{maxWidth:500}}>
      <UMLBox x={10}  y={70}  w={110} name="Command"    color={c}/>
      <UMLBox x={170} y={70}  w={130} name="Aggregate"  color={c} methods={["+handle(cmd)","+apply(event)"]}/>
      <UMLBox x={170} y={150} w={130} name="EventStore" color={c} methods={["+append(event)","+load(id)"]}/>
      <UMLBox x={360} y={20}  w={130} name="Event"      color={c} fields={["+type","+payload","+timestamp"]}/>
      <UMLBox x={360} y={120} w={130} name="Projection" color={c} methods={["+on(event)"]}/>
      <Arr x1={120} y1={105} x2={170} y2={105} color={c} dashed label="sends"/>
      <Arr x1={235} y1={140} x2={235} y2={150} color={c} dashed label="stores"/>
      <Arr x1={300} y1={95}  x2={360} y2={60}  color={c} dashed label="emits"/>
      <Arr x1={300} y1={175} x2={360} y2={155} color={c} dashed label="replays"/>
    </svg>
  ),
};
