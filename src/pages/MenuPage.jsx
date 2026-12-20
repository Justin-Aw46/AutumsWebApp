import { useEffect, useMemo, useRef, useState } from 'react'
import autumsLogo from '../assets/AutumsLogoRound.png'
import { products } from '../products.js'
import { pickupDateValue } from '../pickup.js'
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
  const cartButton = useRef(null)
  const closeCartButton = useRef(null)
  const [cart, setCart] = useState(loadCart)
  const [announcement, setAnnouncement] = useState('')
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [customer, setCustomer] = useState({ email: '', phone: '', pickupDate: '' })

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!isCartOpen) return undefined

    closeCartButton.current?.focus()

    function closeOnEscape(event) {
      if (event.key === 'Escape') setIsCartOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      cartButton.current?.focus()
    }
  }, [isCartOpen])

  const cartItems = useMemo(
    () => products.filter((product) => cart[product.id]).map((product) => ({
      ...product,
      quantity: cart[product.id],
    })),
    [cart],
  )
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0)
  const subtotalInCents = cartItems.reduce(
    (subtotal, item) => subtotal + item.priceInCents * item.quantity,
    0,
  )

  function addToCart(product) {
    setCart((currentCart) => ({
      ...currentCart,
      [product.id]: (currentCart[product.id] || 0) + 1,
    }))
    setIsCartOpen(true)
    setAnnouncement(`${product.name} added to cart.`)
  }

  function changeQuantity(productId, amount) {
    setCart((currentCart) => {
      const nextQuantity = (currentCart[productId] || 0) + amount
      if (nextQuantity <= 0) {
        const nextCart = { ...currentCart }
        delete nextCart[productId]
        return nextCart
      }
      return { ...currentCart, [productId]: nextQuantity }
    })
  }

  function removeFromCart(productId) {
    setCart((currentCart) => {
      const nextCart = { ...currentCart }
      delete nextCart[productId]
      return nextCart
    })
  }

  function updateCustomer(event) {
    const { name, value } = event.target
    setCustomer((current) => ({ ...current, [name]: value }))
  }

  async function startCheckout(event) {
    event.preventDefault()
    if (!pickupDateValue(customer.pickupDate)) {
      setCheckoutError('Enter a valid upcoming date in DD/MM/YYYY. We are closed on Mondays.')
      return
    }
    setIsCheckingOut(true)
    setCheckoutError('')

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map(({ id, quantity }) => ({ id, quantity })),
          customer,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Checkout could not be started.')
      if (!result.url) throw new Error('Stripe did not return a checkout link.')

      window.location.assign(result.url)
    } catch (error) {
      setCheckoutError(error.message || 'Checkout could not be started. Please try again.')
      setIsCheckingOut(false)
    }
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
            <button
              className="cart-button"
              type="button"
              aria-label={`Shopping cart${cartCount ? `, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : ''}`}
              aria-haspopup="dialog"
              aria-expanded={isCartOpen}
              ref={cartButton}
              onClick={() => setIsCartOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 5h2l2.2 9.2h8.7l2-6H7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="18" r="1.4" />
                <circle cx="16" cy="18" r="1.4" />
              </svg>
              {cartCount > 0 && <span className="cart-count">{cartCount > 99 ? '99+' : cartCount}</span>}
            </button>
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

      {isCartOpen && (
        <div className="cart-layer">
          <button className="cart-backdrop" type="button" aria-label="Close cart" onClick={() => setIsCartOpen(false)} />
          <section
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-cart-title"
          >
            <div className="cart-drawer-header">
              <div>
                <p className="cart-kicker">AUTUMN&apos;S BAKEHOUSE</p>
                <h2 id="menu-cart-title">Your cart <span>({cartCount})</span></h2>
              </div>
              <button ref={closeCartButton} className="cart-close" type="button" onClick={() => setIsCartOpen(false)} aria-label="Close cart">×</button>
            </div>

            {cartItems.length === 0 ? (
              <div className="cart-empty">
                <span aria-hidden="true">♡</span>
                <h3>Your cart is waiting</h3>
                <p>Add a bakehouse classic and it&apos;ll show up here.</p>
                <button type="button" onClick={() => setIsCartOpen(false)}>Browse the menu</button>
              </div>
            ) : (
              <div className="cart-content">
                <div className="cart-items">
                  {cartItems.map((item) => (
                    <article className="cart-item" key={item.id}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-details">
                        <h3>{item.name}</h3>
                        <p>{formatPrice(item.priceInCents)} each</p>
                        <div className="cart-item-actions">
                          <div className="quantity-control" aria-label={`${item.name} quantity`}>
                            <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
                            <span aria-live="polite">{item.quantity}</span>
                            <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={`Increase ${item.name} quantity`}>+</button>
                          </div>
                          <button className="remove-item" type="button" onClick={() => removeFromCart(item.id)}>Remove</button>
                        </div>
                      </div>
                      <strong className="cart-item-total">{formatPrice(item.priceInCents * item.quantity)}</strong>
                    </article>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="cart-subtotal"><span>Subtotal</span><strong>{formatPrice(subtotalInCents)}</strong></div>
                  <form className="pickup-form" onSubmit={startCheckout}>
                    <h3>Pickup details</h3>
                    <p>Choose a pickup date. We are closed on Mondays.</p>
                    <label>
                      Email for confirmation
                      <input type="email" name="email" autoComplete="email" maxLength={254} required value={customer.email} onChange={updateCustomer} />
                    </label>
                    <label>
                      Contact number
                      <input type="tel" name="phone" autoComplete="tel" maxLength={30} required value={customer.phone} onChange={updateCustomer} />
                    </label>
                    <label>
                      Pickup date
                      <input type="text" name="pickupDate" placeholder="DD/MM/YYYY" inputMode="numeric" maxLength={10} required value={customer.pickupDate} onChange={updateCustomer} />
                    </label>
                    {checkoutError && <p className="checkout-error" role="alert">{checkoutError}</p>}
                    <button className="checkout-button" type="submit" disabled={isCheckingOut}>
                      {isCheckingOut ? 'Opening secure checkout…' : 'Continue to secure checkout'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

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
