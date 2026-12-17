import { useRef } from 'react'
import './App.css'

function App() {
  const productCarousel = useRef(null)

  const products = [
    {
      name: 'Assorted Tea Cakes',
      price: '$5.80',
      description: 'Buttery, moist tea cakes inspired by autumn flavours.',
      image:
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: "Toasted S'mores Pie",
      price: '$58',
      description: '70% dark chocolate filling with a toasted marshmallow meringue.',
      image:
        'https://images.unsplash.com/photo-1567327613485-fbc7bf196198?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Signature Maple Tea Cake',
      price: '$18.80',
      description: 'Pure Maple extracts with nutty and toffee undertones.',
      image:
        'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Autumn Apple Tart',
      price: '$8.50',
      description: 'Crisp pastry filled with spiced apples and a little brown sugar.',
      image:
        'https://images.unsplash.com/photo-1562007908-17c67e878c88?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Chocolate Celebration Cake',
      price: '$48',
      description: 'Rich chocolate layers finished with a smooth cocoa buttercream.',
      image:
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Cinnamon Morning Bun',
      price: '$6.20',
      description: 'A soft, flaky bun rolled in cinnamon sugar and baked golden.',
      image:
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Berry Cream Tart',
      price: '$9.80',
      description: 'Seasonal berries on vanilla cream in a buttery tart shell.',
      image:
        'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85',
    },
  ]

  return (
    <div className="site">
      <header className="header">
        <button className="menu-button" aria-label="Open menu">
          <span />
          <span />
          <span />
        </button>

        <a className="brand" href="#top" aria-label="Autumn's Bakehouse home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M15 30c1-8 4-14 9-18 5 4 8 10 9 18" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="18" cy="34" r="3" fill="currentColor" />
              <circle cx="30" cy="34" r="3" fill="currentColor" />
              <path d="M20 25c2 2 6 2 8 0" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
          <span>autumn&apos;s bakehouse</span>
        </a>

        <button className="cart-button" aria-label="Shopping cart">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 5h2l2.2 9.2h8.7l2-6H7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="9" cy="18" r="1.4" />
            <circle cx="16" cy="18" r="1.4" />
          </svg>
        </button>
      </header>

      <nav className="nav" aria-label="Main navigation">
        <a href="#events">Events</a>
        <a href="#menu">Menu</a>
        <a href="#faq">FAQ</a>
        <a href="#location">cafe autumn&apos;s</a>
      </nav>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-shade" />
          <div className="hero-copy">
            <span className="eyebrow">Freshly baked upon order</span>
            <p className="announcement">NEW CAFE NOW OPEN AT MAT T AR</p>
            <h1 id="hero-title">Homely warm pastries<br />made with love</h1>
          </div>
          <a className="bakehouse-badge" href="#menu" aria-label="View the menu">
            <span className="badge-cap" />
            <span className="badge-face">A</span>
          </a>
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
                    <p className="price">FROM {product.price}</p>
                    <p className="description">{product.description}</p>
                    <button type="button">Add to cart</button>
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
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=700&q=85"
              alt="The cafe storefront"
            />
            <img
              className="counter"
              src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=700&q=85"
              alt="The cafe counter"
            />
          </div>

          <div className="location-details">
            <div className="hand-drawn-arrow" aria-hidden="true">↝</div>
            <h2>Location</h2>
            <p>
              8 Mtular Rd, Lion City Sailors Training Centre,<br />
              Level 2 @ Pitchside Social, Singapore 387727
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <a className="footer-brand" href="#top">autumn&apos;s bakehouse</a>
          <p>Bringing a taste of autumn into every season, every home<br />and every occasion.</p>
          <address>
            8 Mtular Rd, Lion City Sailors Training Centre,<br />
            Level 2 @ Pitchside Social, Singapore 387727
          </address>
          <a className="email" href="mailto:hello@autumnsbakehouse.com">hello@autumnsbakehouse.com</a>
        </div>
        <div className="footer-links">
          <a href="#top">About</a>
          <a href="#location">Location</a>
          <a href="#faq">FAQ</a>
          <a href="mailto:hello@autumnsbakehouse.com">Contact Us</a>
          <div className="socials">
            <a href="#top" aria-label="Facebook">f</a>
            <a href="#top" aria-label="Instagram">◎</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
