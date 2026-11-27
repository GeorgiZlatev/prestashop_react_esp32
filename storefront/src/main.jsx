import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Check, ChevronDown, Heart, Menu, Minus, Moon, Plus, Search, ShoppingBag, Sparkles, Star, Sun, X, Zap } from 'lucide-react'
import './styles.css'

const products = [
  { id: 1, name: 'ESP32-S3 DevKit', category: 'Boards', price: 14.9, oldPrice: 18.5, tag: 'Бестселър', color: 'orange', image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=85', description: 'Универсалната платка за сериозни прототипи. Wi‑Fi, Bluetooth LE и място за развитие.' },
  { id: 2, name: 'TinyPICO S3', category: 'Boards', price: 22.5, tag: 'Ново', color: 'blue', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=85', description: 'Компактна платка с изненадващо голям характер.' },
  { id: 3, name: 'Sensor Starter Kit', category: 'Kits', price: 29.9, oldPrice: 34.9, tag: '-14%', color: 'green', image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=800&q=85', description: 'Всичко необходимо, за да направиш първата си умна стая.' },
  { id: 4, name: 'ESP32-CAM Pro', category: 'Boards', price: 17.75, tag: 'Търсен', color: 'purple', image: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?auto=format&fit=crop&w=800&q=85', description: 'Дай очи на следващата си идея. Поток, детекция и автоматизация.' },
  { id: 5, name: 'Breadboard Lab Pack', category: 'Essentials', price: 9.9, color: 'yellow', image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=85', description: 'По-добро място за следващата ти добра идея.' },
  { id: 6, name: 'OLED Display 0.96”', category: 'Essentials', price: 6.4, tag: 'Популярен', color: 'teal', image: 'https://images.unsplash.com/photo-1597423244037-7d81f4fbb1b8?auto=format&fit=crop&w=800&q=85', description: 'Малък, ясен дисплей за устройства, които оживяват.' },
]

function App() {
  const [catalog, setCatalog] = useState(products)
  const [cart, setCart] = useState([])
  const [saved, setSaved] = useState([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('Препоръчани')
  const [menu, setMenu] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [dark, setDark] = useState(() => localStorage.getItem('byteboard-theme') === 'dark')

  useEffect(() => {
    fetch('/api/products', { headers: { Accept: 'application/json' } })
      .then(response => response.ok ? response.json() : null)
      .then(payload => {
        const remoteProducts = payload?.products || payload?.product
        if (!Array.isArray(remoteProducts) || !remoteProducts.length) return
        setCatalog(remoteProducts.map(normalizeProduct).filter(Boolean))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let currentVersion
    const checkForUpdate = async () => {
      try {
        const response = await fetch(`/version.txt?check=${Date.now()}`, { cache: 'no-store' })
        const version = (await response.text()).trim()
        if (!currentVersion) currentVersion = version
        else if (version && version !== currentVersion) window.location.reload()
      } catch {
        // The storefront remains usable when the version check is temporarily unavailable.
      }
    }
    checkForUpdate()
    const interval = window.setInterval(checkForUpdate, 10000)
    return () => window.clearInterval(interval)
  }, [])

  const filtered = useMemo(() => {
    const items = catalog.filter(p => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()))
    return [...items].sort((a, b) => sort === 'Цена: ниска към висока' ? a.price - b.price : sort === 'Цена: висока към ниска' ? b.price - a.price : 0)
  }, [catalog, category, query, sort])
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const count = cart.reduce((sum, item) => sum + item.qty, 0)

  const addToCart = product => {
    setCart(current => current.some(item => item.id === product.id) ? current.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item) : [...current, { ...product, qty: 1 }])
    setNotice(`${product.name} added to your cart`)
    setTimeout(() => setNotice(''), 2400)
  }
  const updateQty = (id, delta) => setCart(current => current.map(item => item.id === id ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0))

  const toggleTheme = () => { const next = !dark; setDark(next); localStorage.setItem('byteboard-theme', next ? 'dark' : 'light') }
  return <div className={dark ? 'app dark-theme' : 'app'}>
    <div className="announcement"><span><Sparkles size={14} /> Безплатна доставка над €50</span><span className="announcement-detail">Създадено за makers · Опаковано с грижа · Изпратено от ЕС</span><span className="announcement-link">Разгледай лабораторията <ArrowRight size={13} /></span></div>
    <header className="header">
      <button className="icon-button mobile-menu" onClick={() => setMenu(!menu)} aria-label="Open menu"><Menu /></button>
      <a className="logo" href="#top">BYTE<span>BOARD</span><i>.</i></a>
      <nav className={menu ? 'nav open' : 'nav'}><a href="#shop">Магазин</a><a href="#kits">Starter комплекти</a><a href="#why">За Byteboard</a><a href="#journal">Дневник</a></nav>
      <div className="header-actions"><label className="search"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Търси компоненти..." /></label><button className="icon-button" onClick={toggleTheme} aria-label={dark ? 'Светла тема' : 'Тъмна тема'}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button><button className="icon-button" aria-label="Запазени продукти"><Heart size={20} fill={saved.length ? 'currentColor' : 'none'} /><em>{saved.length}</em></button><button className="icon-button bag" onClick={() => setCartOpen(true)} aria-label="Пазарска чанта"><ShoppingBag size={20} /><em>{count}</em></button></div>
    </header>
    <main id="top">
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> Хардуер за любопитни хора</div><h1>Създай нещо,<br /><i>което си струва.</i></h1><p>Внимателно подбрани ESP32 платки, сензори и основни компоненти, с които идеята ти става реален проект.</p><a href="#shop" className="primary-button">Разгледай колекцията <ArrowRight size={17} /></a><div className="hero-proof"><div className="avatars"><span>Г</span><span>М</span><span>А</span><span>+</span></div><span>Обичано от <b>2 400+ makers</b></span></div></div><div className="hero-art"><div className="art-glow" /><div className="board board-main"><div className="board-chip">ESP<br /><small>32</small></div><div className="board-lines" /><span className="board-label">BYTEBOARD / 01</span><div className="board-pins">{Array.from({ length: 8 }).map((_, i) => <i key={i} />)}</div></div><div className="board board-small"><div className="mini-led" /><div className="mini-chip" /></div><div className="floating-note note-one"><Zap size={14} fill="currentColor" /> Wi-Fi + BLE</div><div className="floating-note note-two">Създадено за <b>творене</b> <span>↗</span></div><div className="circle-text">САМО<br />ЛЮБОПИТНИ<br />УМОВЕ</div></div></section>
      <section className="trust-row"><span>ПРЕПОРЪЧАНО ОТ</span><b>Hackster</b><b>ARDUINO</b><b>◎ maker.pro</b><b>element14</b><span className="trust-end">4.9 <Star size={13} fill="currentColor" /> от 180+ отзива</span></section>
      <section id="shop" className="shop-section"><div className="section-head"><div><div className="eyebrow">Подбрани находки</div><h2>Започни с <i>искра.</i></h2></div><p>Малки платки. Големи възможности.<br />Всичко нужно, за да започнеш.</p></div><div className="shop-toolbar"><div className="pills">{[['All', 'Всички'], ['Boards', 'Платки'], ['Kits', 'Комплекти'], ['Essentials', 'Основи']].map(([value, label]) => <button key={value} className={category === value ? 'pill active' : 'pill'} onClick={() => setCategory(value)}>{label}</button>)}</div><label className="sort">Подреди <select value={sort} onChange={e => setSort(e.target.value)}><option>Препоръчани</option><option>Цена: ниска към висока</option><option>Цена: висока към ниска</option></select><ChevronDown size={15} /></label></div><div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product} saved={saved.includes(product.id)} onSave={() => setSaved(current => current.includes(product.id) ? current.filter(id => id !== product.id) : [...current, product.id])} onAdd={() => addToCart(product)} />)}</div>{!filtered.length && <div className="empty">Няма намерени компоненти. Пробвай друго търсене.</div>}</section>
      <section id="kits" className="feature-banner"><div className="feature-copy"><div className="eyebrow">Първият ти проект</div><h2>Любопитство, <i>в кутия.</i></h2><p>Нашите starter комплекти са най-краткият път до първия момент „работи!“. Ясни ръководства, качествени части и никакви мистериозни компоненти.</p><a href="#shop" className="text-link">Разгледай комплектите <ArrowRight size={16} /></a></div><div className="kit-box"><div className="kit-sticker">BB<br /><span>01</span></div><div className="kit-title">SENSOR<br /><b>STARTER KIT</b></div><div className="kit-parts"><span /><span /><span /><span /><span /></div><div className="kit-foot">BYTEBOARD · НАПРАВИ ГО ИСТИНСКО</div></div></section>
      <section id="why" className="values"><div className="eyebrow">Начинът Byteboard</div><h2>Добрият хардуер трябва да се усеща<br /><i>като преднина.</i></h2><div className="value-grid"><Value icon="01" title="Подбрано, не претрупано" text="Тестваме нещата, които продаваме, за да направиш следващата си поръчка уверено." /><Value icon="02" title="Създадено за инерция" text="Ясни спецификации, честни снимки и ръководства, които не застават на пътя ти." /><Value icon="03" title="Малко по-човешко" text="Истински хора, истинска поддръжка и общност, която обича да споделя." /></div></section>
    </main>
    <footer id="journal"><div className="footer-main"><a className="logo" href="#top">BYTE<span>BOARD</span><i>.</i></a><p>Хардуер за любопитни хора.<br />Създаден да бъде създаван.</p><div className="footer-links"><div><b>Разгледай</b><a href="#shop">Всички продукти</a><a href="#kits">Starter комплекти</a><a href="#why">Нашият подход</a></div><div><b>Помощ</b><a href="#top">Доставка и връщане</a><a href="#top">Свържи се с нас</a><a href="#top">Ръководства</a></div><div><b>Остани любопитен</b><p className="newsletter-copy">Понякога пишем на makers.<br />Без шум, само добри неща.</p><label className="email"><input placeholder="Твоят email адрес" /><button aria-label="Абонирай се"><ArrowRight size={17} /></button></label></div></div></div><div className="footer-bottom"><span>© 2025 Byteboard Supply Co.</span><span>С любопитство от София <span className="heart">♥</span></span><span>Поверителност · Условия</span></div></footer>
    {notice && <div className="toast"><Check size={16} /> {notice}</div>}
    {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><h3>Твоята чанта <span>{count}</span></h3><button className="icon-button" onClick={() => setCartOpen(false)}><X /></button></div>{cart.length ? <><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.id}><img src={item.image} /><div><b>{item.name}</b><small>€{item.price.toFixed(2)}</small><div className="qty"><button onClick={() => updateQty(item.id, -1)}><Minus size={13} /></button><span>{item.qty}</span><button onClick={() => updateQty(item.id, 1)}><Plus size={13} /></button></div></div></div>)}</div><div className="cart-total"><span>Междинна сума</span><b>€{total.toFixed(2)}</b></div><button className="primary-button checkout">Към плащане <ArrowRight size={17} /></button><small className="secure"><Check size={14} /> Сигурно плащане · Powered by PrestaShop</small></> : <div className="empty-cart"><ShoppingBag size={36} /><h4>Чантата ти те очаква.</h4><p>Добави нещо добро, за да започнеш.</p><button className="primary-button" onClick={() => setCartOpen(false)}>Разгледай магазина</button></div>}</aside></div>}
  </div>
}

function ProductCard({ product, saved, onSave, onAdd }) { return <article className="product-card"><div className={`product-image ${product.color}`}><img src={product.image} alt="" /><span className="tag">{product.tag || 'Основен'}</span><button className="save" onClick={onSave} aria-label="Запази продукта"><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button><button className="quick-add" onClick={onAdd}>Добави в чантата <Plus size={16} /></button></div><div className="product-info"><div><small>{{ Boards: 'Платки', Kits: 'Комплекти', Essentials: 'Основи' }[product.category]}</small><h3>{product.name}</h3></div><strong>€{product.price.toFixed(2)}</strong></div><p>{product.description}</p></article> }
function Value({ icon, title, text }) { return <div className="value"><span>{icon}</span><h3>{title}</h3><p>{text}</p><a href="#why">Научи повече <ArrowRight size={14} /></a></div> }

function normalizeProduct(product, index) {
  const name = Array.isArray(product.name) ? product.name[0]?.value || product.name[0]?.language?.value : product.name
  if (!name) return null
  return {
    id: Number(product.id),
    name,
    category: 'Boards',
    price: Number(product.price || 0),
    tag: 'PrestaShop',
    color: ['orange', 'blue', 'green', 'purple', 'yellow', 'teal'][index % 6],
    image: products[index % products.length].image,
    description: stripHtml(Array.isArray(product.description_short) ? product.description_short[0]?.value : product.description_short) || 'Качествен компонент от каталога на BYTEBOARD.'
  }
}

function stripHtml(value = '') { return value.replace(/<[^>]*>/g, '').trim() }

createRoot(document.getElementById('root')).render(<App />)
