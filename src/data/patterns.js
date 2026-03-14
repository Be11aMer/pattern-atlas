export const PATTERNS = [
{ id:"singleton",      name:"Singleton",       category:"Creational",
oneliner:"One instance only — controlled global access point.",
what:"Restricts a class to a single instance and provides a static access method.",
why:"When exactly one object must coordinate across the system — config, logging, thread pools.",
when:"Database connection pools, logging services, application config, service locators.",
whenNot:"When global state makes testing hard. When it becomes a god object. Concurrency-heavy scenarios without thread-safety.",
participants:["Singleton — private constructor + static getInstance()"],
realWorld:["Logger.getInstance()","ConfigManager","Database connection pool","Application registry"],
confusedWith:[{name:"Static Class",why:"Singleton can implement interfaces and be lazily initialized; static classes cannot"}],
relatedPatterns:["Abstract Factory (often implemented as Singleton)","Facade (often Singleton)","Flyweight (uses shared instances)"],
tradeoffs:["✓ Single controlled instance","✓ Lazy init possible","✗ Hard to unit test","✗ Hides dependencies","✗ Thread safety needs care"],
starterQuestions:["When does Singleton become an anti-pattern?","How do you make it thread-safe in Java?","Singleton vs dependency injection?"],
code:`class Singleton {
  private static instance: Singleton | null = null;
  private constructor() {}

  static getInstance(): Singleton {
    if (!Singleton.instance)
      Singleton.instance = new Singleton();
    return Singleton.instance;
  }

  doWork(): void { /* ... */ }
}

const a = Singleton.getInstance();
const b = Singleton.getInstance();
console.log(a === b); // true`, }, { id:"factory-method", name:"Factory Method",  category:"Creational", oneliner:"Let subclasses decide which objects to create.", what:"Defines an interface for creating objects but lets subclasses decide which class to instantiate.", why:"Avoids hardcoding class names. When subclasses should control object creation.", when:"Frameworks that allow user extension, platform-specific UI, parsers, serializers.", whenNot:"Only one product type that never changes — direct construction is simpler.", participants:["Creator — declares factory method","ConcreteCreator — overrides it","Product — interface for objects created","ConcreteProduct — actual product"], realWorld:["Cross-platform UI widget factories","Logger factory (file/console/network)","Document editors","Plugin systems"], confusedWith:[{name:"Abstract Factory",why:"Abstract Factory creates families of products; Factory Method creates one product via subclassing"}], relatedPatterns:["Abstract Factory (uses Factory Methods)","Template Method (similar structure)","Prototype (alternative to subclassing)"], tradeoffs:["✓ Decouples creation from use","✓ Open/Closed for new products","✗ Can cause subclass explosion","✗ Client may need to subclass Creator"], starterQuestions:["Factory Method vs Abstract Factory?","When over just a constructor?","Show me this in Python"], hasSequence: true, code:`interface Button { render(): void; }

class WindowsButton implements Button {
  render() { console.log("Windows button"); }
}
class MacButton implements Button {
  render() { console.log("Mac button"); }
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

  select(...fields: string[]) {
    this.parts.push(\`SELECT \${fields.join(", ")}\`);
    return this;
  }
  from(table: string) {
    this.parts.push(\`FROM \${table}\`);
    return this;
  }
  where(cond: string) {
    this.conditions.push(cond);
    return this;
  }
  build(): string {
    if (this.conditions.length)
      this.parts.push(\`WHERE \${this.conditions.join(" AND ")}\`);
    return this.parts.join(" ");
  }
}

new QueryBuilder()
  .select("id","name")
  .from("users")
  .where("active=true")
  .build();`, }, { id:"abstract-factory", name:"Abstract Factory", category:"Creational", oneliner:"Create families of related objects without specifying their concrete classes.", what:"Provides an interface for creating families of related or dependent objects without specifying their concrete classes. Think of it as a factory of factories.", why:"When a system must be independent of how its products are created. Ensures product families are always used together and never mixed (WinButton with MacCheckbox).", when:"Cross-platform UI toolkits, database driver families, theme/skin systems. Any time you have families of related products that must be used consistently.", whenNot:"When you only have one product type — Factory Method is simpler. When adding a new product type requires changing the factory interface (hard to extend).", participants:["AbstractFactory — interface with createX() methods for each product","ConcreteFactory — creates one product family (WinFactory, MacFactory)","AbstractProduct — interface per product type (Button, Checkbox)","ConcreteProduct — specific product (WinButton, MacButton)","Client — uses only abstract interfaces"], realWorld:["Cross-platform UI frameworks (Windows/Mac/Web widgets)","Database toolkit (MySQL/Postgres driver families)","Theme systems (dark/light component sets)","Cloud provider SDKs (AWS vs Azure service families)"], confusedWith:[{name:"Factory Method",why:"Factory Method uses inheritance — one product per subclass. Abstract Factory uses composition — one factory creates a whole product family"}], relatedPatterns:["Factory Method (Abstract Factory often uses Factory Methods internally)","Singleton (ConcreteFactories are often Singletons)","Prototype (ConcreteFactory can use Prototype to create products)"], tradeoffs:["✓ Product family consistency guaranteed","✓ Decouples client from concrete products","✓ Easy to swap whole product families","✗ Hard to add new product types (must change all factories)","✗ More classes and interfaces"], starterQuestions:["Abstract Factory vs Factory Method — the real difference?","How do you add a new product type without breaking existing factories?","Show me this in a React theming system"], hasSequence: true, code:`// Abstract products
interface Button   { render(): void; }
interface Checkbox { check(): void;  }

// Concrete products — Windows family
class WinButton   implements Button   { render() { console.log("Win button");   } }
class WinCheckbox implements Checkbox { check()  { console.log("Win checkbox"); } }

// Concrete products — Mac family
class MacButton   implements Button   { render() { console.log("Mac button");   } }
class MacCheckbox implements Checkbox { check()  { console.log("Mac checkbox"); } }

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
        ...this,
        skills: [...this.skills],          // copy array
        position: { ...this.position },    // copy nested object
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
    if (!proto) throw new Error(\`Unknown unit: \${name}\`);
    return proto.clone();  // cheap copy, not re-init
  }
}

const registry = new UnitRegistry();

// Expensive creation happens once
registry.register("orc", new GameUnit("Orc", 100, ["slash","block"], {x:0,y:0}));

// Cheap cloning from then on
const orc1 = registry.spawn("orc");
const orc2 = registry.spawn("orc");
orc1.position = { x: 10, y: 5 };   // independent copies
console.log(orc2.position);          // { x: 0, y: 0 }`, }, { id:"adapter",       name:"Adapter",           category:"Structural", oneliner:"Bridge incompatible interfaces without modifying either.", what:"Wraps an incompatible object so it works with a different interface.", why:"Integrate third-party libs or legacy code without changing either side.", when:"Legacy system integration, third-party wrappers, incremental refactoring.", whenNot:"When you control both interfaces — just refactor.", participants:["Target — interface client expects","Adaptee — existing incompatible class","Adapter — wraps Adaptee, implements Target","Client — uses Target only"], realWorld:["XML→JSON adapter","Legacy payment gateway wrapper","Arrays.asList() in Java","ORM driver adapters"], confusedWith:[{name:"Facade",why:"Facade simplifies a complex subsystem; Adapter makes two incompatible interfaces compatible"}], relatedPatterns:["Bridge (similar structure, different intent)","Decorator (also wraps, but adds behavior)","Proxy (also wraps, controls access)"], tradeoffs:["✓ No modifications to existing code","✓ Single Responsibility","✗ Many adapters = complexity","✗ Sometimes easier to refactor"], starterQuestions:["Adapter vs Facade?","Class adapter vs object adapter?","How does Adapter support Open/Closed?"], code:`interface JsonSource { getData(): object[]; }

class LegacyXml {
  getXml(): string { return "<data><item id='1'/></data>"; }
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
  read(): string { return "raw"; }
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
  write(d: string) { super.write("[zip]"+d); }
  read(): string { return super.read().replace("[zip]",""); }
}

const src = new Compress(new Encrypt(new FileSource()));
src.write("hello"); // compressed + encrypted`, }, { id:"facade",        name:"Facade",             category:"Structural", oneliner:"Simplify a complex subsystem with one clean entry point.", what:"A class providing a simplified interface to a complex subsystem.", why:"Reduces coupling, makes common cases easy without removing advanced access.", when:"Subsystems with complex interdependencies. Layered architecture entry points.", whenNot:"When clients need fine-grained control. Don't let Facade become a god object.", participants:["Facade — simplified interface","Subsystem classes — real workers","Client — uses Facade only"], realWorld:["Computer startup button","Compiler facade (lex/parse/codegen)","Payment facade (fraud/billing/gateway)"], confusedWith:[{name:"Adapter",why:"Adapter makes two incompatible interfaces work together; Facade simplifies one complex subsystem"}], relatedPatterns:["Abstract Factory (Facade for object creation)","Mediator (reduces coupling between objects, not client/subsystem)","Singleton (Facades are often Singletons)"], tradeoffs:["✓ Isolates complexity","✓ Reduces coupling","✗ Can become a god object","✗ May hide useful features"], starterQuestions:["Facade vs Adapter?","When does Facade become anti-pattern?","Facade vs Mediator?"], code:`class VideoDecoder { decode(f:string) { return {}; } }
class AudioDecoder { decode(f:string) { return {}; } }
class VideoEncoder { encode(v:any,f:string) { return Buffer.from(""); } }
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

new VideoFacade().convert("input.avi","mp4");`, }, { id:"proxy",         name:"Proxy",              category:"Structural", oneliner:"Control access to an object with a same-interface surrogate.", what:"A substitute that controls access to the real object — same interface, different behavior layer.", why:"Add lazy init, caching, logging, or access control without changing the real object.", when:"Lazy loading, caching, ACL, instrumentation, remote resources.", whenNot:"When the overhead adds latency with no benefit.", participants:["Subject — common interface","RealSubject — actual worker","Proxy — wraps and controls access"], realWorld:["Virtual proxy for large images","Cache proxy","Protection proxy (ACL)","ORM lazy loading"], confusedWith:[{name:"Decorator",why:"Decorator is about adding behavior; Proxy is about controlling access. Both wrap, but different intent"}], relatedPatterns:["Decorator (similar wrapping structure)","Adapter (also wraps, but for interface conversion)","Facade (simplifies, doesn't control)"], tradeoffs:["✓ Access control without touching real object","✓ Caching/logging for free","✗ Latency","✗ Stale cache risk"], starterQuestions:["Proxy vs Decorator — how to tell them apart?","Types of Proxy?","How does virtual proxy enable lazy loading?"], code:`interface ImageService { get(url: string): string; }

class RealImage implements ImageService {
  get(url: string): string {
    console.log(\`Fetching \${url}...\`);
    return \`<img:\${url}>\`;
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
svc.get("photo.jpg"); // fetches
svc.get("photo.jpg"); // cache hit`, }, { id:"composite",     name:"Composite",          category:"Structural", oneliner:"Compose objects into tree structures and treat individual objects and compositions uniformly.", what:"Composes objects into tree structures to represent part-whole hierarchies. Lets clients treat individual objects (Leaf) and compositions (Composite) identically through a common interface.", why:"When you need to represent hierarchical structures (trees) and want client code to work uniformly regardless of whether it's dealing with a single item or a whole subtree.", when:"File systems (files and folders), DOM/UI component trees, org charts, menu systems, arithmetic expression trees, scene graphs in games.", whenNot:"When the hierarchy is shallow and unlikely to nest. When Leaf and Composite need very different interfaces — the uniformity assumption breaks down.", participants:["Component — abstract interface for both Leaf and Composite","Leaf — no children, does actual work","Composite — has children Component[], delegates operation to them","Client — uses Component interface, unaware if Leaf or Composite"], realWorld:["HTML DOM (elements contain elements)","React component tree","File system (files and directories)","UI widget hierarchy","Arithmetic expression trees"], confusedWith:[{name:"Decorator",why:"Decorator also wraps a Component, but adds behavior to one object. Composite manages a collection of children and delegates to all of them"}], relatedPatterns:["Decorator (similar recursive composition)","Iterator (traverse Composite trees)","Visitor (add operations to Composite tree without changing it)","Builder (often used to build Composite trees)"], tradeoffs:["✓ Uniform treatment of leaf and composite","✓ Easy to add new component types","✓ Recursive tree operations are clean","✗ Hard to restrict what goes in a Composite","✗ Can over-generalise — not every hierarchy fits"], starterQuestions:["Composite vs Decorator — they both wrap, what's different?","How do you traverse a Composite tree?","Show me Composite in a file system"], code:`// Component — uniform interface for leaf and composite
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
    console.log(\`\${"  ".repeat(indent)}📄 \${this.name} (\${this.size}KB)\`);
  }
}

// Composite — contains children of type Component
class Directory extends FileSystemItem {
  private children: FileSystemItem[] = [];

  add(item: FileSystemItem)    { this.children.push(item); }
  remove(item: FileSystemItem) { this.children = this.children.filter(c=>c!==item); }

  // Delegates to all children — client doesn't know if leaf or composite
  getSize(): number { return this.children.reduce((sum,c) => sum + c.getSize(), 0); }
  display(indent = 0) {
    console.log(\`\${"  ".repeat(indent)}📁 \${this.name}/\`);
    this.children.forEach(c => c.display(indent + 1));
  }
}

const root = new Directory("root");
const src  = new Directory("src");
src.add(new File("index.ts", 12));
src.add(new File("utils.ts", 8));
root.add(src);
root.add(new File("README.md", 3));

root.display();
// 📁 root/
//   📁 src/
//     📄 index.ts (12KB)
//     📄 utils.ts (8KB)
//   📄 README.md (3KB)
console.log(root.getSize()); // 23`, }, { id:"strategy",      name:"Strategy",           category:"Behavioral", oneliner:"Swap algorithms at runtime — encapsulate and make them interchangeable.", what:"Extracts algorithms into separate classes with a common interface. Context delegates to current strategy.", why:"Eliminates conditionals for algorithm selection. New algorithm = new class.", when:"Payment methods, sorting, compression, auth strategies, rendering modes.", whenNot:"2-3 strategies that never change — a simple function parameter is cleaner.", participants:["Context — holds Strategy, delegates","Strategy — algorithm interface","ConcreteStrategy — one algorithm"], realWorld:["Payment (Credit/PayPal/Crypto)","Sort algorithms","Compression formats","Auth (OAuth/JWT/SAML)"], confusedWith:[{name:"State",why:"Strategy is selected by client and stays; State transitions itself based on context conditions"}], relatedPatterns:["State (similar structure, different intent)","Command (Strategy encapsulates action; Command encapsulates request)","Template Method (uses inheritance; Strategy uses composition)"], tradeoffs:["✓ Open/Closed for new strategies","✓ Eliminates conditionals","✓ Runtime swap","✗ Client must know strategies","✗ Overhead for simple cases"], starterQuestions:["Strategy vs State?","Strategy with lambdas?","Show me Strategy replacing a switch statement"], hasSequence: true, code:`interface SortStrategy { sort(data: number[]): number[]; }

class QuickSort implements SortStrategy {
  sort(d: number[]) { return [...d].sort((a,b)=>a-b); }
}
class BubbleSort implements SortStrategy {
  sort(d: number[]) {
    const a=[...d];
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
    this.listeners.set(e, [...(this.listeners.get(e)??[]), o]);
  }
  off(e: string, o: Observer) {
    this.listeners.set(e, (this.listeners.get(e)??[]).filter(x=>x!==o));
  }
  emit(e: string, data: unknown) {
    (this.listeners.get(e)??[]).forEach(o => o.update(e, data));
  }
}

class UserStore extends EventEmitter {
  private name = "";
  setName(n: string) { this.name=n; this.emit("change",{name:n}); }
}

const store = new UserStore();
store.on("change", { update: (_,d) => console.log("UI:", d) });
store.setName("Alice"); // observer notified`, }, { id:"cor",           name:"Chain of Responsibility", category:"Behavioral", oneliner:"Pass a request along a handler chain until one handles it.", what:"Handlers are linked; each either processes the request or forwards it to the next.", why:"Decouples sender from receiver. Handlers can be added/removed/reordered without touching others.", when:"Support ticket escalation, HTTP middleware, event bubbling, auth pipelines, logging filters.", whenNot:"When every handler must process the request (use Observer). When guaranteed handling is needed.", participants:["Handler — handle() and setNext()","ConcreteHandler — handles or forwards","Client — sends to first handler"], realWorld:["Express.js middleware","Support escalation","DOM event bubbling","Logging filters","ATM dispensing"], confusedWith:[{name:"Observer",why:"Observer notifies ALL observers; CoR passes to ONE handler that can stop the chain"}], relatedPatterns:["Command (CoR can use Command objects as requests)","Composite (CoR can traverse a Composite tree)","Decorator (both chain, but Decorator always calls next)"], tradeoffs:["✓ Decouples sender/receiver","✓ Add/remove handlers freely","✗ No guarantee of handling","✗ Hard to trace request flow","✗ Per-hop performance cost"], starterQuestions:["CoR vs Observer?","Guarantee the request is always handled?","CoR in Express middleware?"], hasSequence: true, code:`abstract class Handler {
  private next: Handler | null = null;
  setNext(h: Handler): Handler { this.next=h; return h; }
  handle(req: number): string | null {
    return this.next?.handle(req) ?? null;
  }
}

class L1 extends Handler {
  handle(sev: number) { return sev<=1 ? "L1 resolved" : super.handle(sev); }
}
class L2 extends Handler {
  handle(sev: number) { return sev<=2 ? "L2 resolved" : super.handle(sev); }
}
class L3 extends Handler {
  handle(sev: number) { return sev<=3 ? "L3 resolved" : super.handle(sev); }
}

const chain = new L1();
chain.setNext(new L2()).setNext(new L3());
chain.handle(1); // "L1 resolved"
chain.handle(3); // passes L1, L2 → "L3 resolved"`, }, { id:"command",       name:"Command",            category:"Behavioral", oneliner:"Encapsulate requests as objects for undo/redo, queuing, and logging.", what:"Turns a request into an object with execute() and undo(). Decouples invoker from receiver.", why:"Enables undo/redo, history, queuing, and transactional behavior without coupling.", when:"Text editors, transaction systems, task queues, macro recording, GUI actions.", whenNot:"Simple function calls with no history/queuing needs — the structure overhead isn't worth it.", participants:["Command — execute()+undo()","ConcreteCommand — uses Receiver","Receiver — does real work","Invoker — stores history","Client — creates Commands"], realWorld:["Editor undo/redo","Database transactions","Job schedulers","Git commit/revert","Remote control buttons"], confusedWith:[{name:"Strategy",why:"Strategy encapsulates an algorithm; Command encapsulates a request with state (for undo)"}], relatedPatterns:["Memento (store state for Command undo)","Observer (Commands can be queued and observed)","Prototype (clone Commands for history)"], tradeoffs:["✓ Undo/redo","✓ Decouple invoker/receiver","✓ Macro composition","✗ Many small classes","✗ Undo logic complexity"], starterQuestions:["How to implement undo with Command?","Command vs Strategy?","Command in a job queue?"], hasSequence: true, code:`interface Command { execute(): void; undo(): void; }

class Editor {
  private text = "";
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
h.run(new InsertCmd(e,"Hello"));
h.run(new InsertCmd(e," World"));
e.get();    // "Hello World"
h.undo();
e.get();    // "Hello"`, }, { id:"state",         name:"State",              category:"Behavioral", oneliner:"Let an object change behavior by swapping its internal state object.", what:"State-specific behavior lives in separate State classes. Context delegates to current state, which can transition itself.", why:"Eliminates large switch/if-else on state. Each state is self-contained and testable.", when:"Traffic lights, vending machines, order workflows, TCP connections, game character states.", whenNot:"2-3 states that rarely change — a boolean/enum is simpler.", participants:["Context — delegates to current State","State — interface for state behavior","ConcreteState — implements behavior, triggers transitions"], realWorld:["Traffic light","Order status (Pending→Processing→Shipped→Delivered)","TCP connection states","Document workflow (Draft→Review→Published)"], confusedWith:[{name:"Strategy",why:"Strategy: client chooses and sets algorithm; State: transitions itself internally based on conditions"}], relatedPatterns:["Strategy (similar structure, opposite control)","Singleton (States are often Singletons)","Flyweight (share state objects across contexts)"], tradeoffs:["✓ Eliminates state conditionals","✓ Open/Closed for new states","✓ Transitions localized","✗ More classes","✗ Overkill for 2-3 states"], starterQuestions:["State vs Strategy — the real difference?","Who controls transitions — Context or State?","State for a traffic light?"], code:`interface OrderState { confirm(): void; ship(): void; cancel(): void; }

class Order {
  state: OrderState = new Pending(this);
  confirm() { this.state.confirm(); }
  ship()    { this.state.ship(); }
  cancel()  { this.state.cancel(); }
  setState(s: OrderState) { this.state = s; }
}

class Pending implements OrderState {
  constructor(private o: Order) {}
  confirm() { console.log("Confirmed"); this.o.setState(new Processing(this.o)); }
  ship()    { console.log("Must confirm first"); }
  cancel()  { console.log("Cancelled"); }
}
class Processing implements OrderState {
  constructor(private o: Order) {}
  confirm() { console.log("Already confirmed"); }
  ship()    { console.log("Shipped"); this.o.setState(new Shipped(this.o)); }
  cancel()  { console.log("Too late"); }
}
class Shipped implements OrderState {
  constructor(private o: Order) {}
  confirm() { console.log("Already shipped"); }
  ship()    { console.log("Already shipped"); }
  cancel()  { console.log("Cannot cancel shipped order"); }
}`, }, { id:"mediator",      name:"Mediator",           category:"Behavioral", oneliner:"Reduce chaotic dependencies between objects by routing all communication through a central hub.", what:"Defines an object that encapsulates how a set of objects interact. Objects no longer refer to each other directly — they communicate only through the mediator.", why:"Eliminates the many-to-many web of references between objects. Adding new colleagues means adding logic only to the mediator, not to every existing object.", when:"Chat rooms, air traffic control, UI forms where controls react to each other, event buses, workflow orchestrators.", whenNot:"When there are only a few components with simple interactions. Don't mediate what two objects can simply call directly.", participants:["Mediator — interface for notify()","ConcreteMediator — knows all colleagues, implements coordination","Colleague — holds mediator ref, calls notify() instead of other colleagues"], realWorld:["Air traffic control tower","Chat room server","UI dialog orchestrator","Event bus / message broker","MVC Controller"], confusedWith:[{name:"Observer",why:"Observer: subject notifies all subscribers broadcast-style. Mediator: colleagues send events to one hub which routes selectively — centralized vs distributed"}], relatedPatterns:["Observer (Mediator often uses Observer internally)","Facade (Mediator coordinates peers; Facade simplifies subsystem to outsiders)","Command (Commands can be routed through Mediator)"], tradeoffs:["✓ Eliminates many-to-many coupling","✓ Centralizes coordination logic","✓ Colleagues become simpler","✗ Mediator can become a god object","✗ Single point of failure"], starterQuestions:["Mediator vs Observer — when do I choose each?","How is MVC Controller related to Mediator?","Show me Mediator for a UI form with dependent fields"], hasSequence: true, code:`interface Mediator { notify(sender: object, event: string): void; }

abstract class Component {
  constructor(protected mediator: Mediator) {}
}

class LoginForm extends Component {
  private valid = false;
  setEmail(email: string) {
    this.valid = email.includes("@");
    this.mediator.notify(this, "emailChanged");
  }
  isValid() { return this.valid; }
}

class SubmitButton extends Component {
  enable()  { console.log("Button enabled");  }
  disable() { console.log("Button disabled"); }
}

class ErrorMsg extends Component {
  show(msg: string) { console.log(\`Error: \${msg}\`); }
  hide()            { console.log("Error hidden"); }
}

class AuthDialog implements Mediator {
  constructor(
    private form: LoginForm,
    private btn:  SubmitButton,
    private err:  ErrorMsg
  ) {}

  notify(sender: object, event: string): void {
    if (sender === this.form && event === "emailChanged") {
      if (this.form.isValid()) { this.btn.enable();  this.err.hide(); }
      else                     { this.btn.disable(); this.err.show("Invalid email"); }
    }
  }
}

const form = new LoginForm(null!);
const btn  = new SubmitButton(null!);
const err  = new ErrorMsg(null!);
const dialog = new AuthDialog(form, btn, err);
form.setEmail("alice");       // disable, show error
form.setEmail("alice@x.com"); // enable, hide error`, }, { id:"template-method", name:"Template Method", category:"Behavioral", oneliner:"Define a fixed algorithm skeleton in a base class; let subclasses fill in specific steps.", what:"Defines the skeleton of an algorithm in a base class method, deferring specific steps to subclasses. Subclasses override steps without changing the overall structure.", why:"Eliminates code duplication when multiple classes share the same algorithmic skeleton but differ in specific steps.", when:"Data processing pipelines, framework hooks, report generators, game AI turn structure, testing setUp/tearDown.", whenNot:"When the skeleton itself varies — use Strategy (composition) instead. When you want to avoid inheritance for the variation.", participants:["AbstractClass — defines templateMethod() with fixed skeleton and abstract/hook steps","ConcreteClass — implements abstract steps, optionally overrides hooks","Hook — optional step with default (often empty) implementation"], realWorld:["React lifecycle (render, componentDidMount)","JUnit setUp/tearDown","Data import pipelines","Game AI turn structure","HTTP request processing"], confusedWith:[{name:"Strategy",why:"Template Method: inheritance — subclasses override steps at compile time. Strategy: composition — inject different algorithm at runtime. Template Method is static; Strategy is dynamic"}], relatedPatterns:["Strategy (composition alternative to Template Method inheritance)","Factory Method (often called within template methods)","Observer (hooks can notify observers)"], tradeoffs:["✓ Eliminates duplicate skeleton code","✓ Enforces invariant algorithm structure","✗ Tight inheritance coupling","✗ Liskov risk if subclasses change semantics","✗ Can lead to deep hierarchies"], starterQuestions:["Template Method vs Strategy — which is better?","What's the difference between an abstract step and a hook?","Show me Template Method in a data pipeline"], hasSequence: true, code:`abstract class DataImporter {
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
  protected readData(s: string)          { return \`id,name\\n1,Alice\\n2,Bob\`; }
  protected parseData(raw: string)       { return raw.split("\\n").slice(1).map(l => { const [id,name]=l.split(","); return {id:+id,name}; }); }
  protected transformData(d: object[])   { return d.map((r:any) => ({...r, name:r.name.toUpperCase()})); }
  protected saveData(d: object[])        { console.log("Saved", d.length, "records"); }
}

class StrictCsvImporter extends CsvImporter {
  protected validateData(d: object[]): void {
    if (d.length === 0) throw new Error("Empty dataset");
    console.log(\`Validated \${d.length} records\`);
  }
}

new CsvImporter().import("data.csv");
new StrictCsvImporter().import("data.csv");`, }, 
// ── ARCHITECTURAL ────────────────────────────────────────────────────────── 
{ id:"mvc",           name:"MVC",                category:"Architectural", oneliner:"Separate data (Model), presentation (View), and user interaction (Controller).", what:"Divides application into three interconnected components: Model owns data/logic, View renders UI, Controller handles input and updates Model.", why:"Separates concerns so UI and logic can evolve independently. Enables parallel development and testing.", when:"Web frameworks (Rails, Django, Laravel), desktop apps, any app needing testable separation of UI and logic.", whenNot:"Simple scripts or single-screen UIs where the separation adds overhead without benefit.", participants:["Model — data, business logic, state","View — renders Model data","Controller — handles input, orchestrates Model+View"], realWorld:["Rails, Django, Laravel","Spring MVC","ASP.NET MVC","UIKit (iOS)"], confusedWith:[{name:"MVVM",why:"MVVM uses two-way data binding (ViewModel); MVC uses a Controller that explicitly updates View"}], relatedPatterns:["Observer (Model notifies View via Observer)","Strategy (Controller can swap strategies)","Composite (Views often compose)"], tradeoffs:["✓ Separation of concerns","✓ Independent testing","✓ Parallel team development","✗ Controller can bloat (fat controller)","✗ Can over-engineer simple UIs"], starterQuestions:["MVC vs MVVM vs MVP?","Where does business logic live in MVC?","How does MVC work in a REST API?"], code:`// Model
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
    console.log("Users:", users.map(u=>u.name).join(", "));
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
ctrl.addUser("Alice"); // View auto-updates`, }, { id:"repository",    name:"Repository",         category:"Architectural", oneliner:"Abstract data access behind a collection-like interface — decouple domain from persistence.", what:"A repository mediates between domain and data mapping layers. It gives the domain a collection-like interface for accessing domain objects.", why:"Swappable data sources. Testable domain logic (mock repo). Centralized query logic.", when:"Domain-driven design, any app where data source may change, when unit testing data access.", whenNot:"Simple CRUD apps where the abstraction adds no value. When ORM already provides sufficient abstraction.", participants:["IRepository — interface with CRUD and query methods","ConcreteRepository — implements with SQL/Mongo/etc","Entity — domain object","Service — uses IRepository, not concrete class"], realWorld:["Spring Data repositories","Entity Framework","ActiveRecord (implicit)","Any DAO pattern"], confusedWith:[{name:"DAO",why:"DAO is closer to raw data access; Repository is domain-oriented and works with Entities, not rows"}], relatedPatterns:["Unit of Work (tracks changes across multiple repositories)","Factory (repositories often use factories)","Specification (encapsulate query logic)"], tradeoffs:["✓ Swappable data source","✓ Testable domain logic","✓ Centralized queries","✗ Extra abstraction layer","✗ Can leak ORM specifics"], starterQuestions:["Repository vs DAO?","Unit of Work + Repository?","How to mock a repository for tests?"], code:`interface IUserRepo {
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
    console.log(\`Order created for user \${cmd.userId}\`);
  }
}

// Queries (read side — different model, optimized for reads)
interface Query<T> { execute(): T; }
interface OrderSummary { id:number; status:string; total:number; }

class GetOrdersQuery implements Query<OrderSummary[]> {
  constructor(private userId: number) {}
  execute(): OrderSummary[] {
    // reads from denormalized read model / projection
    return [{ id:1, status:"shipped", total:99 }];
  }
}

// Dispatcher (Mediator)
class CommandBus {
  dispatch(cmd: Command): void {
    if (cmd instanceof CreateOrderCmd) new CreateOrderHandler().handle(cmd);
  }
}`, }, { id:"event-sourcing", name:"Event Sourcing",    category:"Architectural", oneliner:"Store state as an immutable sequence of events — replay them to rebuild any state.", what:"Instead of storing current state, store every event that led to it. State is derived by replaying events from the event store.", why:"Full audit trail. Time travel (replay to any point). Event-driven integration. Append-only writes are fast.", when:"Financial systems, audit-heavy domains, collaborative real-time apps, systems that need replayable history.", whenNot:"Simple CRUD apps. When eventual consistency is hard to explain to stakeholders. High query complexity for current state.", participants:["Event — immutable record of something that happened","Aggregate — processes commands, emits events","EventStore — append-only log of events","Projection — builds read model from events"], realWorld:["Banking transaction ledgers","Git (commits are events)","Kafka-based event streams","Audit logs","Shopping cart in e-commerce"], confusedWith:[{name:"CQRS",why:"Event Sourcing is about how state is stored. CQRS is about separating read/write models. They complement each other"}], relatedPatterns:["CQRS (often paired — events drive projections)","Observer (projections subscribe to events)","Memento (similar time-travel concept, smaller scope)"], tradeoffs:["✓ Full audit history","✓ Event-driven integration","✓ Time travel / replay","✗ Eventual consistency","✗ Schema evolution of events is hard","✗ Query complexity for current state"], starterQuestions:["Event Sourcing vs regular database?","How do you handle schema changes to old events?","Event Sourcing + CQRS — how do they fit together?"], code:`// Events — immutable records
interface DomainEvent { type: string; timestamp: Date; }
class ItemAdded   implements DomainEvent { type="ItemAdded";   timestamp=new Date(); constructor(public item:string){} }
class ItemRemoved implements DomainEvent { type="ItemRemoved"; timestamp=new Date(); constructor(public item:string){} }
class OrderPlaced implements DomainEvent { type="OrderPlaced"; timestamp=new Date(); }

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
cart.addItem("Book"); cart.addItem("Pen");
// Replay to new instance
const rebuilt = Cart.fromEvents(cart.getHistory());`,
},
];
