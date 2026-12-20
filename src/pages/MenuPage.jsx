import { useEffect, useState } from 'react'
import autumsLogo from '../assets/AutumsLogoRound.png'
import { products } from '../products.js'
import '../App.css'

const CART_STORAGE_KEY = 'autums-bakehouse-cart'

function formatPrice(priceInCents) {
  return `$${(priceInCents / 100).toFixed(2)}`
}

function loadCart() {
  try {
    const savedCart = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '{}')
    return Object.fromEntries(
      Object.entries(savedCart).filter(([productId, quantity]) =>
        products.some((product) => product.id === productId) &&
        Number.isInteger(quantity) &&
        quantity > 0,
      ),
    )
  } catch {
    return {}
  }
}

function MenuPage() {
  const [cart, setCart] = useState(loadCart)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const cartCount = Object.values(cart).reduce((count, quantity) => count + quantity, 0)

  function addToCart(product) {
    setCart((currentCart) => ({
      ...currentCart,
      [product.id]: (currentCart[product.id] || 0) + 1,
    }))
    setAnnouncement(`${product.name} added to cart.`)
  }

  return (
    <div className="site menu-page">
      <div className="sticky-header">
        <header className="header">
          <button className="menu-button" type="button" aria-label="Open menu">
            <span />
            <span />
            <span />
          </button>

          <a className="brand" href="/" aria-label="Autumn's Bakehouse home">
            <img className="brand-mark" src={autumsLogo} alt="" />
            <span>autumn&apos;s bakehouse</span>
          </a>

          <div className="events-header-actions" aria-label="Quick actions">
            <button className="search-button" type="button" aria-label="Search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
            <a className="cart-button" href="/?cart=open" aria-label={`Shopping cart${cartCount ? `, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : ''}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 5h2l2.2 9.2h8.7l2-6H7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="18" r="1.4" />
                <circle cx="16" cy="18" r="1.4" />
              </svg>
              {cartCount > 0 && <span className="cart-count">{cartCount > 99 ? '99+' : cartCount}</span>}
            </a>
          </div>
        </header>

        <nav className="nav" aria-label="Main navigation">
          <a href="/events">Events</a>
          <a className="active" href="/menu" aria-current="page">Menu</a>
          <a href="/#faq">FAQ</a>
          <a href="/#location">cafe autumn&apos;s</a>
        </nav>
      </div>

      <main className="menu-page-main">
        <div className="menu-grid">
          {products.map((product) => (
            <article className="menu-product-card" key={product.id}>
              <img src={product.image} alt={product.name} />
              <h1>{product.name}</h1>
              <p className="menu-product-price">{formatPrice(product.priceInCents)}</p>
              <p className="menu-product-description">{product.description}</p>
              <button type="button" onClick={() => addToCart(product)}>Add to Cart</button>
            </article>
          ))}
        </div>
      </main>

      <p className="visually-hidden" aria-live="polite" aria-atomic="true">{announcement}</p>

      <footer className="events-footer menu-footer">
        <div className="events-footer-main">
          <div>
            <a className="footer-brand" href="/">autumn&apos;s bakehouse</a>
            <p>Bringing a taste of autumn into every season, every home<br />and every occasion.</p>
            <address>
              8 Mattar Rd, Lion City Sailors Training Centre,<br />
              Level 2 @ Pitchside Social, Singapore 387727
            </address>
            <a className="email" href="mailto:hello@autumnsbakehouse.com">hello@autumnsbakehouse.com</a>
          </div>
          <div className="footer-links">
            <a href="/#top">About</a>
            <a href="/#location">Location</a>
            <a href="/#faq">FAQ</a>
            <a href="mailto:hello@autumnsbakehouse.com">Contact Us</a>
            <div className="socials" aria-label="Social media">
              <a href="https://www.facebook.com/p/Autumns-Bakehouse-61592875987027/" aria-label="Facebook" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm2.2 6.1h-1.4c-.5 0-.6.2-.6.7v1.3h2l-.2 2h-1.8v5.5h-2.3v-5.5H8.4v-2h1.5V8.6c0-1.8.9-2.7 2.8-2.7h1.5v2.2Z" />
                </svg>
              </a>
              <a href="https://www.instagram.com/autumns.sg/" aria-label="Instagram" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="17.5" cy="6.8" r="1.2" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default MenuPage
