import { useEffect, useMemo, useRef, useState } from 'react'
import autumsLogo from '../assets/AutumsLogoRound.png'
import '../App.css'

const products = [
    {
      id: 'tea-cakes',
      name: 'Tea Cakes',
      priceInCents: 580,
      description: 'Buttery, moist tea cakes inspired by autumn flavours.',
      image:
        'https://res.cloudinary.com/dufrqh5qv/image/upload/f_auto,q_auto,w_900,c_limit/v1797493278/Cloudinary-Upload/Bundt_Group_Edited_smrb0f.jpg',
    },
    {
      id: 'toasted-smores-pie',
      name: "Toasted S'mores Pie",
      priceInCents: 5800,
      description: '70% dark chocolate filling with a toasted marshmallow meringue.',
      image:
        'https://images.unsplash.com/photo-1567327613485-fbc7bf196198?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: 'signature-maple-tea-cake',
      name: 'Signature Maple Tea Cake',
      priceInCents: 1880,
      description: 'Pure Maple extracts with nutty and toffee undertones.',
      image:
        'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: 'autumn-apple-tart',
      name: 'Autumn Apple Tart',
      priceInCents: 850,
      description: 'Crisp pastry filled with spiced apples and a little brown sugar.',
      image:
        'https://images.unsplash.com/photo-1562007908-17c67e878c88?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: 'chocolate-celebration-cake',
      name: 'Chocolate Celebration Cake',
      priceInCents: 4800,
      description: 'Rich chocolate layers finished with a smooth cocoa buttercream.',
      image:
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: 'cinnamon-morning-bun',
      name: 'Cinnamon Morning Bun',
      priceInCents: 620,
      description: 'A soft, flaky bun rolled in cinnamon sugar and baked golden.',
      image:
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: 'berry-cream-tart',
      name: 'Berry Cream Tart',
      priceInCents: 980,
      description: 'Seasonal berries on vanilla cream in a buttery tart shell.',
      image:
        'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85',
    },
]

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

function HomePage() {
  const productCarousel = useRef(null)
  const cartButton = useRef(null)
  const closeCartButton = useRef(null)
  const [cart, setCart] = useState(loadCart)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cartAnnouncement, setCartAnnouncement] = useState('')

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
    setCartAnnouncement(`${product.name} added to cart.`)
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

  return (
    <div className="site">
      <div className="sticky-header">
        <header className="header">
          <button className="menu-button" aria-label="Open menu">
            <span />
            <span />
            <span />
          </button>

          <a className="brand" href="#top" aria-label="Autumn's Bakehouse home">
            <img className="brand-mark" src={autumsLogo} alt="" />
            <span>autumn&apos;s bakehouse</span>
          </a>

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
        </header>

        <nav className="nav" aria-label="Main navigation">
          <a href="#events">Events</a>
          <a href="#menu">Menu</a>
          <a href="#faq">FAQ</a>
          <a href="#location">cafe autumn&apos;s</a>
        </nav>
      </div>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-shade" />
          <div className="hero-copy">
            <span className="eyebrow">Freshly baked upon order</span>
            <p className="announcement">NEW CAFE NOW OPEN AT MATTAR</p>
            <h1 id="hero-title">Homely warm pastries<br />made with love</h1>
          </div>
          <div className="bakehouse-badge" role="img" aria-label="Autumn's Bakehouse logo">
            <img src={autumsLogo} alt="" />
          </div>
        </section>

        <section className="products-section" id="menu">
          <div className="section-heading">
            <h2>OUR BAKEHOUSE CLASSICS</h2>
            <p>Loved by our neighbours and friends, the classics never go wrong.</p>
          </div>

          <div className="product-carousel-layout">
            <article className="featured-card">
              <div className="storefront" aria-hidden="true">
                <span>BAKERY</span>
              </div>
              <div>
                <p className="featured-label">ALL-TIME<br />FAVOURITES</p>
                <a className="outline-button" href="#menu">View all</a>
              </div>
            </article>

            <div className="product-carousel">
              <div className="carousel-controls" aria-label="Product carousel controls">
                <button
                  type="button"
                  aria-label="Scroll products left"
                  onClick={() => productCarousel.current?.scrollBy({ left: -300, behavior: 'smooth' })}
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Scroll products right"
                  onClick={() => productCarousel.current?.scrollBy({ left: 300, behavior: 'smooth' })}
                >
                  ›
                </button>
              </div>

              <div className="product-grid" ref={productCarousel} tabIndex={0} aria-label="Bakehouse classics">
                {products.map((product) => (
                  <article className="product-card" key={product.name}>
                    <img src={product.image} alt="" />
                    <h3>{product.name}</h3>
                    <p className="price">FROM {formatPrice(product.priceInCents)}</p>
                    <p className="description">{product.description}</p>
                    <button type="button" onClick={() => addToCart(product)}>Add to cart</button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="orange-banner" aria-label="Seasonal feature">
          <div className="orange-banner-copy">
            <span />
          </div>
        </section>

        <section className="events-section" id="events">
          <div className="section-heading">
            <h2>BAKES TO COMPLETE YOUR EVENT</h2>
            <p>Looking for something special for your event?</p>
            <a className="yellow-button" href="#location">Shop whole pies &gt;</a>
          </div>

          <div className="event-grid">
            <a className="event-card" href="#location">
              <img
                src="https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=85"
                alt="A table set for a party"
              />
              <span>BAKES FOR YOUR PARTY <b>→</b></span>
            </a>
            <a className="event-card" href="#location">
              <img
                src="https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1200&q=85"
                alt="A picnic table with cake"
              />
              <span>BAKES FOR YOUR PICNIC <b>→</b></span>
            </a>
          </div>

          <p className="event-note">A rustic pie for your D&amp;D game, or something homely to add to your picnic.</p>
        </section>

        <section className="location-section" id="location">
          <div className="location-images">
            <img
              className="shop-sign"
              src="https://res.cloudinary.com/dufrqh5qv/image/upload/v1797560779/DSCF5037-compressed_lsucog.jpg"
              alt="The cafe storefront"
            />
            <img
              className="counter"
              src="https://res.cloudinary.com/dufrqh5qv/image/upload/v1797560780/DSCF5044-compressed_jkm6ft.jpg"
              alt="The cafe counter"
            />
          </div>

          <div className="location-details">
            <div className="hand-drawn-arrow" aria-hidden="true">↝</div>
            <h2>Location</h2>
            <p>
              8 Mattar Rd, Lion City Sailors Training Centre,<br />
              Level 2 @ Pitchside Social, Singapore 387727
            </p>
            <h3>Opening Hours</h3>
            <p>
              Closed on Mondays<br />
              Tues - Fri | 11am - 6pm<br />
              Sat - Sun | 8am - 6pm
            </p>
          </div>
        </section>
      </main>

      <p className="visually-hidden" aria-live="polite" aria-atomic="true">{cartAnnouncement}</p>

      {isCartOpen && (
        <div className="cart-layer">
          <button className="cart-backdrop" type="button" aria-label="Close cart" onClick={() => setIsCartOpen(false)} />
          <section
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="cart-drawer-header">
              <div>
                <p className="cart-kicker">AUTUMN&apos;S BAKEHOUSE</p>
                <h2 id="cart-title">Your cart <span>({cartCount})</span></h2>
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
              <>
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
                  <p>Taxes and any delivery fees are calculated at checkout.</p>
                  <button className="checkout-placeholder" type="button" disabled>Checkout coming soon</button>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      <footer className="footer">
        <div>
          <a className="footer-brand" href="#top">autumn&apos;s bakehouse</a>
          <p>Bringing a taste of autumn into every season, every home<br />and every occasion.</p>
          <address>
            8 Mattar Rd, Lion City Sailors Training Centre,<br />
            Level 2 @ Pitchside Social, Singapore 387727
          </address>
          <a className="email" href="mailto:hello@autumnsbakehouse.com">hello@autumnsbakehouse.com</a>
        </div>
        <div className="footer-links">
          <a href="#top">About</a>
          <a href="#location">Location</a>
          <a href="#faq">FAQ</a>
          <a href="mailto:hello@autumnsbakehouse.com">Contact Us</a>
          <div className="socials" aria-label="Social media">
            <a
              href="https://www.facebook.com/p/Autumns-Bakehouse-61592875987027/"
              aria-label="Autumn's Bakehouse on Facebook"
              target="_blank"
              rel="noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm2.2 6.1h-1.4c-.5 0-.6.2-.6.7v1.3h2l-.2 2h-1.8v5.5h-2.3v-5.5H8.4v-2h1.5V8.6c0-1.8.9-2.7 2.8-2.7h1.5v2.2Z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/autumns.sg/"
              aria-label="Autumn's Bakehouse on Instagram"
              target="_blank"
              rel="noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="17.5" cy="6.8" r="1.2" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
