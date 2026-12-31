import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useSearchParams } from "react-router-dom";
import { Search, ShoppingBag, Plus, Minus, X, ChefHat, LayoutDashboard, ClipboardList, Utensils, QrCode, Settings, Bell, CheckCircle2, Clock3, LogOut, Menu as MenuIcon } from "lucide-react";
import { demoCategories, demoMenu } from "./data/demoMenu";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { rupees, type CartLine, type MenuItem, type OrderStatus } from "./lib/types";

function CustomerApp() {
  const [params] = useSearchParams();
  const table = Number(params.get("table") || 1);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [menu, setMenu] = useState<MenuItem[]>(demoMenu);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Demo menu is showing. Connect Supabase to enable live ordering.");

  useEffect(() => {
    if (!supabase) return;
    supabase.from("menu_items").select("*").eq("is_available", true).then(({data,error}) => {
      if (!error && data?.length) setMenu(data as MenuItem[]);
    });
  }, []);

  const filtered = useMemo(() => menu.filter(x =>
    (category === "all" || x.category_id === category) &&
    `${x.name} ${x.description || ""}`.toLowerCase().includes(query.toLowerCase())
  ), [menu, category, query]);
  const count = cart.reduce((n,x) => n+x.quantity,0);
  const subtotal = cart.reduce((n,x) => n+x.item.price_paise*x.quantity,0);
  const add = (item: MenuItem) => setCart(old => {
    const found = old.find(x => x.item.id === item.id);
    return found ? old.map(x => x.item.id===item.id ? {...x,quantity:x.quantity+1}:x) : [...old,{item,quantity:1}];
  });
  const change = (id:string, delta:number) => setCart(old => old.map(x=>x.item.id===id?{...x,quantity:Math.max(0,x.quantity+delta)}:x).filter(x=>x.quantity>0));
  async function checkout() {
    if (!cart.length) return;
    if (!supabase) { setNotice("Demo only: connect Supabase and configure the Razorpay Edge Functions to accept real orders and payments."); return; }
    setBusy(true);
    try {
      const {data,error} = await supabase.functions.invoke("create-payment-order", {
        body:{ table_number:table, items:cart.map(x=>({menu_item_id:x.item.id,quantity:x.quantity})) }
      });
      if(error) throw error;
      if(!data?.key_id || !data?.razorpay_order_id) throw new Error(data?.error || "Payment setup unavailable");
      const RazorpayCtor = (window as any).Razorpay;
      if(!RazorpayCtor) throw new Error("Razorpay Checkout did not load. Please refresh.");
      const checkout = new RazorpayCtor({
        key:data.key_id, amount:data.amount, currency:"INR", order_id:data.razorpay_order_id,
        name:data.restaurant_name || "TableTap Restaurant", description:`Table ${table} order`,
        prefill:{}, notes:{table_number:String(table)},
        theme:{color:"#e87935"},
        handler: async (response:any) => {
          const {error:verifyError} = await supabase!.functions.invoke("verify-payment", {body:response});
          if(verifyError) setNotice("Payment verification is pending. Please show the payment reference to staff; do not pay again.");
          else { setCart([]); setShowCart(false); setNotice("Payment verified. Your order has been sent to the kitchen."); }
        },
        modal:{ ondismiss:()=>setNotice("Checkout closed. If money was debited, please wait for payment reconciliation before retrying.") }
      });
      checkout.open();
    } catch(e:any) { setNotice(e.message || "Could not start checkout."); }
    finally { setBusy(false); }
  }

  return <div className="customer-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark">T</span><span>table<span className="brand-light">tap</span><small>GOOD FOOD. NO WAIT.</small></span></Link>
      <div className="table-pill"><span className="pulse"/> TABLE {Number.isFinite(table)&&table>0?table:"—"}</div>
      <button className="cart-top" onClick={()=>setShowCart(true)} aria-label="Open cart"><ShoppingBag size={19}/><b>{count}</b></button>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">FRESHLY MADE · JUST FOR YOU</span><h1>Good food.<br/><em>Great mood.</em></h1><p>Pick your favourites, place your order, and we'll bring the good stuff to your table.</p><a className="hero-cta" href="#menu">Explore menu <span>↘</span></a></div>
        <div className="hero-photo"><img src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200" alt="Fresh burger and fries"/><div className="photo-sticker">MADE<br/>WITH ♥</div></div>
      </section>
      <section className="menu-section" id="menu">
        <div className="section-heading"><div><span className="eyebrow">THE GOOD STUFF</span><h2>Our menu<span>.</span></h2></div><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find something delicious"/></label></div>
        <div className="categories"><button className={category==="all"?"active":""} onClick={()=>setCategory("all")}>Everything</button>{demoCategories.map(c=><button key={c.id} className={category===c.id?"active":""} onClick={()=>setCategory(c.id)}>{c.name}</button>)}</div>
        <div className="food-grid">{filtered.map(item=><article className="food-card" key={item.id}>
          <div className="food-image"><img src={item.image_url || "https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=900"} alt={item.name}/><span className={item.is_veg?"veg-dot":"nonveg-dot"} title={item.is_veg?"Vegetarian":"Non-vegetarian"}/>{!item.is_available&&<span className="sold-out">Sold out</span>}</div>
          <div className="food-info"><div className="food-title"><h3>{item.name}</h3><strong>{rupees(item.price_paise)}</strong></div><p>{item.description}</p><button className="add-btn" disabled={!item.is_available} onClick={()=>add(item)}><Plus size={16}/> Add to order</button></div>
        </article>)}</div>
        {!filtered.length&&<div className="empty">No dishes found. Try another search.</div>}
      </section>
      <footer><span className="brand"><span className="brand-mark">T</span> tabletap</span><span>Made for good times · Table {table}</span></footer>
    </main>
    {notice&&<div className="notice" role="status"><span>{notice}</span><button onClick={()=>setNotice("")}><X size={16}/></button></div>}
    {showCart&&<div className="scrim" onClick={()=>setShowCart(false)}><aside className="cart-panel" onClick={e=>e.stopPropagation()}>
      <div className="cart-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your order</h2></div><button className="icon-btn" onClick={()=>setShowCart(false)}><X/></button></div>
      <div className="cart-lines">{cart.length?cart.map(x=><div className="cart-line" key={x.item.id}><img src={x.item.image_url||""} alt=""/><div className="cart-line-info"><b>{x.item.name}</b><span>{rupees(x.item.price_paise)}</span><div className="quantity"><button onClick={()=>change(x.item.id,-1)}><Minus size={13}/></button><b>{x.quantity}</b><button onClick={()=>change(x.item.id,1)}><Plus size={13}/></button></div></div><strong>{rupees(x.item.price_paise*x.quantity)}</strong></div>):<div className="empty cart-empty"><ShoppingBag size={30}/><b>Your cart is taking a break.</b><span>Add something tasty from the menu.</span></div>}</div>
      <div className="cart-bottom"><div className="total-row"><span>Subtotal</span><b>{rupees(subtotal)}</b></div><div className="total-row muted"><span>Taxes and charges</span><span>Calculated at checkout</span></div><button className="checkout-btn" disabled={!cart.length||busy} onClick={checkout}>{busy?"Preparing checkout…":`Continue to payment · ${rupees(subtotal)}`}</button><small>Secure checkout · UPI, cards and more via Razorpay</small></div>
    </aside></div>}
  </div>;
}

function StaffShell({kind}:{kind:"admin"|"kitchen"|"staff"}) {
  const [orders,setOrders]=useState<any[]>([]);
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState("Connect Supabase and sign in to load live restaurant data.");
  const title=kind==="admin"?"Overview":kind==="kitchen"?"Kitchen display":"Floor & service";
  useEffect(()=>{ if(!supabase)return; let alive=true; const load=async()=>{setLoading(true);const {data,error}=await supabase.from("orders").select("*, order_items(*)").order("created_at",{ascending:false}).limit(80);if(alive){if(!error)setOrders(data||[]);else setMessage(error.message);setLoading(false);}};load();const ch=supabase.channel("staff-orders").on("postgres_changes",{event:"*",schema:"public",table:"orders"},load).subscribe();const poll=setInterval(load,15000);return()=>{alive=false;clearInterval(poll);supabase?.removeChannel(ch)};},[]);
  async function update(id:string,status:OrderStatus){if(!supabase)return;const {error}=await supabase.from("orders").update({status}).eq("id",id);setMessage(error?error.message:`Order updated to ${status}.`);}
  return <div className="staff-layout"><aside className="staff-sidebar"><Link to="/" className="brand"><span className="brand-mark">T</span><span>tabletap<small>RESTAURANT OS</small></span></Link><div className="side-label">WORKSPACE</div><nav>
    <Link className={kind==="admin"?"selected":""} to="/admin"><LayoutDashboard size={18}/> Overview</Link>
    <Link className={kind==="kitchen"?"selected":""} to="/kitchen"><ChefHat size={18}/> Kitchen</Link>
    <Link className={kind==="staff"?"selected":""} to="/staff"><Utensils size={18}/> Floor & service</Link>
    <a href="#orders"><ClipboardList size={18}/> Orders</a><a href="#tables"><QrCode size={18}/> Tables & QR</a><a href="#settings"><Settings size={18}/> Settings</a>
  </nav><div className="sidebar-bottom"><span className="online-dot"/> Restaurant workspace</div></aside>
  <main className="staff-main"><header className="staff-top"><div><span className="eyebrow">RESTAURANT WORKSPACE</span><h1>{title}</h1></div><div className="staff-actions"><span className="live-pill"><span className="pulse"/> LIVE</span><button className="avatar">R</button></div></header>
    <div className="staff-welcome"><div><h2>{kind==="kitchen"?"Orders coming up.":"Here's what's happening."}</h2><p>{kind==="kitchen"?"Keep the pass moving. Update each ticket as it progresses.":"A clear view of your restaurant, all in one place."}</p></div><span className="date-chip"><Clock3 size={15}/>{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</span></div>
    <div className="stat-grid"><div className="stat-card"><span>Today's orders</span><b>{orders.length}</b><small>Loaded order records</small></div><div className="stat-card"><span>In progress</span><b>{orders.filter(o=>["received","accepted","preparing"].includes(o.status)).length}</b><small>Need attention</small></div><div className="stat-card"><span>Ready to serve</span><b>{orders.filter(o=>o.status==="ready").length}</b><small>At the pass</small></div><div className="stat-card"><span>Completed</span><b>{orders.filter(o=>o.status==="completed").length}</b><small>Finished orders</small></div></div>
    <section className="orders-section" id="orders"><div className="orders-heading"><div><h2>{kind==="kitchen"?"Live kitchen tickets":"Recent orders"}</h2><p>Updates automatically when connected to Supabase Realtime.</p></div><span className="orders-count">{loading?"Syncing…":`${orders.length} orders`}</span></div>
      {orders.length?<div className="orders-grid">{orders.map(o=><article className="order-card" key={o.id}><div className="order-card-head"><div><span className="order-number">#{String(o.id).slice(0,8).toUpperCase()}</span><h3>Table {o.table_number ?? "—"}</h3></div><span className={`status status-${o.status}`}>{o.status}</span></div><div className="order-items">{(o.order_items||[]).map((it:any)=><div key={it.id}><b>{it.quantity}×</b> {it.item_name_snapshot}</div>)}</div><div className="order-card-foot"><span>{new Date(o.created_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span><b>{rupees(o.total_paise||0)}</b></div><div className="order-buttons">{(kind==="kitchen"?["accepted","preparing","ready"]:["served","completed"]).map(s=><button key={s} onClick={()=>update(o.id,s as OrderStatus)}>{s==="preparing"?"Start prep":s==="ready"?"Mark ready":s==="accepted"?"Accept":s==="served"?"Mark served":"Complete"}</button>)}</div></article>)}</div>:<div className="empty staff-empty"><ChefHat size={32}/><b>{loading?"Loading orders…":"No live orders yet"}</b><span>{message}</span></div>}
    </section>
  </main></div>;
}

export default function App(){
  return <Routes><Route path="/" element={<CustomerApp/>}/><Route path="/admin" element={<StaffShell kind="admin"/>}/><Route path="/kitchen" element={<StaffShell kind="kitchen"/>}/><Route path="/staff" element={<StaffShell kind="staff"/>}/><Route path="*" element={<CustomerApp/>}/></Routes>;
}