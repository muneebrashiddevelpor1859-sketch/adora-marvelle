"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useInView, useMotionValue, animate, AnimatePresence } from "framer-motion";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const PRODUCTS = [
  { id: "noir", name: "Noir Éternel", cat: "Woody", notes: "Black plum, smoked vanilla, patchouli", price: 185 },
  { id: "ambre", name: "Ambre Doré", cat: "Warm", notes: "Amber resin, saffron, warm cedar", price: 210 },
  { id: "rose", name: "Rose Velours", cat: "Floral", notes: "Damask rose, pink pepper, white musk", price: 165 },
  { id: "oud", name: "Oud Mavelle", cat: "Woody", notes: "Aged oud, incense, dark leather", price: 240 },
  { id: "iris", name: "Iris Lumière", cat: "Floral", notes: "Orris butter, violet leaf, soft powder", price: 175 },
  { id: "santal", name: "Santal Soleil", cat: "Warm", notes: "Creamy sandalwood, tonka, bergamot", price: 195 },
];
const FAMILIES = [["Floral", "Petals, dew and soft powder.", "#f2c4cf"], ["Woody", "Cedar, oud and dry smoke.", "#d9c3a3"], ["Warm", "Amber, vanilla and spice.", "#f4cf9a"], ["Fresh", "Citrus peel and cold air.", "#c9e0dc"], ["Gourmand", "Tonka, caramel and cocoa.", "#e4c6b0"]];
const STEPS = [["Source", "We buy rare oils directly from growers in Grasse, Kannauj and Mysore."], ["Compose", "Our perfumers build each scent over months, not weeks."], ["Rest", "Every blend rests for six weeks so the notes settle."], ["Bottle", "Each bottle is filled, sealed and numbered by hand."]];
const REVIEWS = [["I wore Noir Éternel to a wedding and was asked about it all night.", "Ayesha K."], ["Ambre Doré lasts from morning to midnight. Nothing else compares.", "Hamza R."], ["The packaging feels like a gift before you even open it.", "Sana M."]];
const FAQ = [["How long does a bottle last on skin?", "Our eau de parfum lasts 8 to 10 hours on most skin types."], ["How long does delivery take?", "Orders ship within 48 hours. Delivery takes 3 to 5 working days."], ["Can I return a bottle?", "Yes. Unopened bottles can be returned within 14 days."], ["Do you offer gift wrapping?", "Every order ships in a gift box. Add a handwritten note at checkout."]];
const ING = [["Rose", "#f2c4cf"], ["Oud", "#d9c3a3"], ["Amber", "#f4cf9a"], ["Iris", "#cfc3ee"], ["Vanilla", "#efe0c4"], ["Musk", "#e1d6e6"]];

const reveal = { hidden: { opacity: 0, y: 60, filter: "blur(8px)" }, show: (i = 0) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, delay: i * 0.1, ease: [0.2, 0.7, 0.2, 1] } }) };
const V = { initial: "hidden", whileInView: "show", viewport: { once: true, margin: "-80px" }, variants: reveal };

async function post(path, body) {
  try {
    const r = await fetch(`${API}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    return { ok: r.ok, msg: d.message || (r.ok ? "Done." : "Something went wrong. Please try again.") };
  } catch { return { ok: false, msg: "Could not reach the server. Please try again." }; }
}
function Split({ text, delay = 0 }) {
  return text.split("").map((c, i) => <motion.span className="ch" key={i} initial={{ y: "110%", opacity: 0, rotate: 8 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ delay: delay + i * 0.045, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>{c === " " ? "\u00A0" : c}</motion.span>);
}
function Count({ to, suffix = "" }) {
  const ref = useRef(null), inView = useInView(ref, { once: true }), [n, setN] = useState(0);
  useEffect(() => { if (inView) { const c = animate(0, to, { duration: 2.2, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) }); return () => c.stop(); } }, [inView, to]);
  return <b ref={ref}>{n}{suffix}</b>;
}
function Tilt({ children, className, ...p }) {
  const rx = useMotionValue(0), ry = useMotionValue(0);
  return <motion.article className={className} {...p} style={{ rotateX: rx, rotateY: ry }}
    onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); ry.set(((e.clientX - b.left) / b.width - 0.5) * 12); rx.set(-((e.clientY - b.top) / b.height - 0.5) * 12); }}
    onMouseLeave={() => { animate(rx, 0); animate(ry, 0); }}>{children}</motion.article>;
}

export default function Home() {
  const [loaded, setLoaded] = useState(false), [solid, setSolid] = useState(false), [cart, setCart] = useState([]), [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [cat, setCat] = useState("All"), [rev, setRev] = useState(0), [faq, setFaq] = useState(0);
  const [st, setSt] = useState({ contact: "", news: "", order: "" });
  const { scrollYProgress } = useScroll(); const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const hero = useRef(null), about = useRef(null), hs = useRef(null);
  const { scrollYProgress: hp } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const hy = useTransform(hp, [0, 1], [0, 160]), hr = useTransform(hp, [0, 1], [0, 14]);
  const { scrollYProgress: ap } = useScroll({ target: about, offset: ["start end", "end start"] });
  const ay = useTransform(ap, [0, 1], ["-12%", "12%"]);
  const { scrollYProgress: sp } = useScroll({ target: hs, offset: ["start start", "end end"] });
  const hx = useTransform(sp, [0, 1], ["0%", "-62%"]);
  const mx = useSpring(useMotionValue(-300), { stiffness: 90, damping: 18 }), my = useSpring(useMotionValue(-300), { stiffness: 90, damping: 18 });
  useEffect(() => {
    const savedTheme = window.localStorage.getItem("adora-theme");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    const t = setTimeout(() => setLoaded(true), 1700);
    const s = () => setSolid(window.scrollY > 60), m = (e) => { mx.set(e.clientX); my.set(e.clientY); };
    s(); window.addEventListener("scroll", s); window.addEventListener("mousemove", m);
    const r = setInterval(() => setRev((v) => (v + 1) % REVIEWS.length), 5000);
    return () => { clearTimeout(t); clearInterval(r); window.removeEventListener("scroll", s); window.removeEventListener("mousemove", m); };
  }, []);
  useEffect(() => {
    document.body.dataset.theme = theme;
    window.localStorage.setItem("adora-theme", theme);
  }, [theme]);
  const add = (p) => { setCart((c) => c.find((i) => i.id === p.id) ? c.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...p, qty: 1 }]); setOpen(true); };
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0), count = cart.reduce((s, i) => s + i.qty, 0);
  const submit = (key, path, extra) => async (e) => {
    e.preventDefault(); const f = e.currentTarget; setSt((s) => ({ ...s, [key]: "Sending..." }));
    const res = await post(path, { ...Object.fromEntries(new FormData(f)), ...extra });
    setSt((s) => ({ ...s, [key]: res.msg })); if (res.ok) { f.reset(); if (key === "order") setCart([]); }
  };
  const list = PRODUCTS.filter((p) => cat === "All" || p.cat === cat);
  return (<>
    <AnimatePresence>{!loaded && <motion.div className="curtain" exit={{ y: "-100%" }} transition={{ duration: 1, ease: [0.7, 0, 0.2, 1] }}><motion.span initial={{ opacity: 0, letterSpacing: "0.8em" }} animate={{ opacity: 1, letterSpacing: "0.3em" }} transition={{ duration: 1.4 }}>ADORA MAVELLE</motion.span></motion.div>}</AnimatePresence>
    <motion.div className="bar" style={{ scaleX: bar }} />
    <motion.div className="glow" style={{ x: mx, y: my }} />
    <nav className={`nav ${solid ? "solid" : ""}`}>
      <a href="#top" className="logo">ADORA MAVELLE</a>
      <ul>{[["about", "ABOUT"], ["collection", "COLLECTION"], ["craft", "CRAFT"], ["gifts", "GIFT SETS"], ["faq", "FAQ"], ["contact", "CONTACT"]].map(([h, l]) => <li key={h}><a href={`#${h}`}>{l}</a></li>)}</ul>
      <div className="nav-actions">
        <button className="theme-toggle" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`} title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}>
          <span className="theme-icon">{theme === "light" ? "☾" : "☀"}</span><span className="theme-label">{theme === "light" ? "DARK" : "LIGHT"}</span>
        </button>
        <button className="cartbtn" onClick={() => setOpen(true)}>BAG ({count})</button>
      </div>
    </nav>
    <main>
      <header id="top" className="hero" ref={hero}>
        {[8, 22, 38, 55, 70, 86].map((l, i) => <span key={i} className="petal" style={{ left: `${l}%`, animationDuration: `${14 + i * 3}s`, animationDelay: `${-i * 4}s` }} />)}
        <div>
          <p className="tag">NICHE LUXURY PERFUMERY</p>
          <h1><span style={{ display: "block", overflow: "hidden" }}><Split text="Adora" delay={1.9} /></span><em style={{ overflow: "hidden", display: "block" }}><Split text="Mavelle" delay={2.3} /></em></h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={loaded ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.6, duration: 1 }}>Perfumes composed in small batches, made to linger long after you leave the room.</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : {}} transition={{ delay: 1 }} style={{ display: "flex", gap: 14, flexWrap: "wrap" }}><a href="#collection" className="btn fill">SHOP THE COLLECTION</a><a href="#craft" className="btn">OUR CRAFT</a></motion.div>
        </div>
        <motion.div className="herovis" style={{ y: hy }}>
          <div className="ring a" /><div className="ring b" />
          <motion.img className="main" src="/images/hero.svg" alt="Noir Éternel perfume bottle" style={{ rotate: hr }} animate={{ y: [0, -20, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
        </motion.div>
      </header>
      <div className="marquee"><div>{Array(8).fill("Noir Éternel  ·  Ambre Doré  ·  Rose Velours  ·  Oud Mavelle  ·  Iris Lumière  ·  Santal Soleil  ·  ").join("")}</div></div>

      <section id="about" ref={about}><div className="wrap">
        <div className="about">
          <motion.div {...V}><p className="tag">ABOUT US</p><h2 className="h2">Scent is the last thing we forget</h2>
            <p className="lead">Adora Mavelle blends rare raw materials with patient craft. We make fewer bottles so that every one can be exceptional.</p>
            <div className="stats"><div><Count to={6} /><span>weeks of resting</span></div><div><Count to={28} suffix="%" /><span>perfume oil</span></div><div><Count to={500} /><span>bottles per batch</span></div></div></motion.div>
          <motion.div className="pic" {...V} custom={2}><motion.img style={{ y: ay }} src="/images/ambre.svg" alt="Ambre Doré bottle" /></motion.div>
        </div></div></section>

      <section id="collection" style={{ background: "var(--bg2)" }}><div className="wrap">
        <motion.div {...V}><p className="tag">THE COLLECTION</p><h2 className="h2">Six signatures</h2><p className="lead">Each one is poured, rested and bottled by hand.</p></motion.div>
        <div className="filters">{["All", "Floral", "Woody", "Warm"].map((c) => <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>{c}</button>)}</div>
        <motion.div className="grid" layout>{list.map((p, i) => (
          <Tilt className="card" key={p.id} {...V} custom={i % 3}>
            <div className="img"><img src={`/images/${p.id}.svg`} alt={`${p.name} perfume bottle`} /></div>
            <h3>{p.name}</h3><small>{p.notes}</small>
            <div className="row"><span className="price">${p.price}</span><button className="add" onClick={() => add(p)}>ADD TO BAG</button></div>
          </Tilt>))}</motion.div>
      </div></section>

      <div className="spot"><div className="in">
        <motion.img src="/images/noir.svg" alt="Noir Éternel" {...V} />
        <motion.div {...V} custom={2}><p className="tag" style={{ color: "#e9c9cf" }}>SIGNATURE SCENT</p><h2 className="h2">Noir Éternel</h2>
          <p style={{ opacity: .75, maxWidth: 440 }}>A dark, velvet fragrance for evenings. It opens sweet and settles into smoke.</p>
          <div className="pyr"><div><b>Top</b>Black plum, pink pepper</div><div><b>Heart</b>Smoked vanilla, rose</div><div><b>Base</b>Patchouli, amber, musk</div></div>
          <button className="btn" style={{ marginTop: 34, color: "#fff", borderColor: "#fff" }} onClick={() => add(PRODUCTS[0])}>ADD TO BAG · $185</button></motion.div>
      </div></div>

      <section className="hs" ref={hs} id="families"><div className="stick">
        <motion.div {...V} style={{ paddingRight: "5vw" }}><p className="tag">SCENT FAMILIES</p><h2 className="h2" style={{ marginBottom: 0 }}>Find your family</h2></motion.div>
        <motion.div className="track" style={{ x: hx }}>{FAMILIES.map(([n, d, c]) => <div className="fam" key={n} style={{ background: c }}><h3>{n}</h3><p>{d}</p></div>)}</motion.div>
      </div></section>

      <section className="video">
        <video autoPlay muted loop playsInline><source src="https://videos.pexels.com/video-files/3129671/3129671-hd_1920_1080_25fps.mp4" type="video/mp4" /></video><div className="fb" />
        <div className="in"><motion.p className="tag" {...V} style={{ color: "#e8c98f" }}>THE ART OF SLOW LUXURY</motion.p><motion.h2 {...V} custom={1}>Made for the hours after dark</motion.h2><motion.p {...V} custom={2} style={{ opacity: .82, marginTop: 18, maxWidth: 560, marginInline: "auto" }}>A signature is never spoken. It is remembered.</motion.p><motion.a href="#collection" className="btn video-cta" {...V} custom={3}>DISCOVER THE SCENTS</motion.a></div>
      </section>

      <section id="craft"><div className="wrap">
        <motion.div {...V}><p className="tag">OUR CRAFT</p><h2 className="h2">From grower to bottle</h2></motion.div>
        <div className="steps">{STEPS.map(([t, d], i) => <motion.div className="step" key={t} {...V} custom={i}><h4>{t}</h4><p>{d}</p></motion.div>)}</div>
        <div className="ing">{ING.map(([n, c], i) => <motion.div key={n} style={{ background: c }} {...V} custom={i}>{n}</motion.div>)}</div>
      </div></section>

      <section className="rev"><div className="wrap">
        <p className="tag">WHAT CLIENTS SAY</p>
        <AnimatePresence mode="wait"><motion.blockquote key={rev} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: .7 }}>“{REVIEWS[rev][0]}”<br /><small style={{ fontFamily: "var(--sans)", fontStyle: "normal", fontSize: 14, color: "var(--mute)" }}>{REVIEWS[rev][1]}</small></motion.blockquote></AnimatePresence>
        <div className="dots">{REVIEWS.map((_, i) => <i key={i} className={i === rev ? "on" : ""} />)}</div>
      </div></section>

      <section id="gifts"><div className="wrap">
        <motion.div {...V}><p className="tag">GIFT SETS</p><h2 className="h2">Give a signature</h2></motion.div>
        <div className="sets">
          {[["The Discovery Set", "Six 10 ml minis of every scent.", 79, "#f2c4cf", "disc"], ["The Evening Duo", "Noir Éternel and Oud Mavelle, 50 ml each.", 399, "#d9c3a3", "duo"], ["The Rose Ritual", "Rose Velours with a scented candle.", 215, "#f4cf9a", "rit"]].map(([n, d, p, c, id], i) => (
            <motion.div className="set" key={id} style={{ background: c }} {...V} custom={i}><div><h3>{n}</h3><p>{d}</p></div><div className="row"><span className="price" style={{ color: "var(--ink)" }}>${p}</span><button className="add" onClick={() => add({ id, name: n, price: p })}>ADD TO BAG</button></div></motion.div>))}
        </div></div></section>

      <section id="faq"><div className="wrap" style={{ textAlign: "center" }}>
        <motion.div {...V}><p className="tag">QUESTIONS</p><h2 className="h2">Good to know</h2></motion.div>
        <div className="faq">{FAQ.map(([q, a], i) => <div key={q}><button aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)}>{q}<motion.span animate={{ rotate: faq === i ? 45 : 0 }}>+</motion.span></button>
          <AnimatePresence>{faq === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ textAlign: "left" }}>{a}</motion.p>}</AnimatePresence></div>)}</div>
      </div></section>

      <div className="news"><section><motion.div {...V} style={{ maxWidth: 620, margin: "auto" }}>
        <p className="tag" style={{ color: "#e9c9cf" }}>THE LETTER</p><h2 className="h2">Get early access to new batches</h2>
        <form onSubmit={submit("news", "/api/newsletter")}><input name="email" type="email" placeholder="Email address" required /><button className="btn" style={{ color: "#fff", borderColor: "#fff" }}>SUBSCRIBE</button><p className="msg" role="status">{st.news}</p></form>
      </motion.div></section></div>

      <section id="contact"><div className="wrap cgrid">
        <motion.div {...V}><p className="tag">CONTACT</p><h2 className="h2">Write to us</h2><p className="lead">Questions about a scent, a gift or a bulk order? We reply within one working day.</p></motion.div>
        <motion.form {...V} custom={2} onSubmit={submit("contact", "/api/contact")}>
          <input name="name" placeholder="Your name" required /><input name="email" type="email" placeholder="Email address" required /><input name="phone" placeholder="Phone (optional)" />
          <textarea name="message" rows="4" placeholder="Your message" required /><button className="btn fill" type="submit">SEND MESSAGE</button><p className="msg" role="status">{st.contact}</p>
        </motion.form>
      </div></section>
    </main>
    <footer><div className="cols"><div><h4>Adora Mavelle</h4><li>Handcrafted perfumes, small batches.</li></div><div><h4>Shop</h4><li>Collection</li><li>Gift sets</li></div><div><h4>Help</h4><li>Delivery</li><li>Returns</li></div><div><h4>Follow</h4><li>Instagram</li><li>WhatsApp</li></div></div>
      <div className="big">ADORA</div><p style={{ textAlign: "center", color: "var(--mute)", fontSize: 13 }}>© 2026 Adora Mavelle</p></footer>

    <AnimatePresence>{open && (<>
      <motion.div className="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
      <motion.aside className="drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 240 }}>
        <div className="row"><h3 style={{ fontSize: 34 }}>Your bag</h3><button className="add" onClick={() => setOpen(false)}>CLOSE</button></div>
        {cart.length === 0 && <p style={{ color: "var(--mute)" }}>Your bag is empty. Add a fragrance from the collection.</p>}
        {cart.map((i) => <div className="item" key={i.id}><span>{i.name} × {i.qty}</span><span>${i.price * i.qty}</span></div>)}
        {cart.length > 0 && <><div className="row"><span>Total</span><span className="price">${total}</span></div>
          <form onSubmit={submit("order", "/api/order", { items: cart, total })}><input name="name" placeholder="Full name" required /><input name="email" type="email" placeholder="Email" required /><input name="phone" placeholder="Phone" required /><textarea name="address" rows="2" placeholder="Delivery address" required /><button className="btn fill" type="submit">PLACE ORDER</button></form></>}
        <p className="msg" role="status">{st.order}</p>
      </motion.aside></>)}</AnimatePresence>
  </>);
}
