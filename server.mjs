import 'dotenv/config'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Stripe from 'stripe'
import { products } from './src/products.js'
import { pickupDateValue } from './src/pickup.js'
import {
  attachCheckoutSession, createPendingOrder, deliverNotifications, initializeOrders,
  markCheckoutFailed, notificationsConfigured, ordersConfigured, recordCheckoutEvent,
} from './orders.mjs'

const app = express()
const port = Number(process.env.PORT) || 4242
const appUrl = (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '')
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null
const productsById = new Map(products.map((product) => [product.id, product]))
const projectDirectory = path.dirname(fileURLToPath(import.meta.url))
const checkoutRateLimit = rateLimit({
  windowMs: 60_000,
  limit: 12,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many checkout attempts. Please wait a moment and try again.' },
})

app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (request, response) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers['stripe-signature']

  if (!stripe || !webhookSecret) {
    return response.status(503).json({ error: 'Stripe webhook is not configured.' })
  }

  let event
  try {
    event = stripe.webhooks.constructEvent(request.body, signature, webhookSecret)
  } catch (error) {
    console.warn('Stripe webhook signature verification failed:', error.message)
    return response.status(400).send('Invalid Stripe signature.')
  }

  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed'].includes(event.type)) {
    try {
      await recordCheckoutEvent(event)
      void deliverNotifications().catch((error) => console.error('Notification worker failed:', error.message))
    } catch (error) {
      console.error('Could not record checkout event:', error.message)
      return response.status(500).json({ error: 'Order processing failed.' })
    }
  }

  return response.json({ received: true })
})

app.use(express.json({ limit: '16kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ stripeConfigured: Boolean(stripe), ordersConfigured, notificationsConfigured })
})

app.post('/api/create-checkout-session', checkoutRateLimit, async (request, response) => {
  if (!stripe) {
    return response.status(503).json({ error: 'Checkout is not configured yet. Add a Stripe test secret key to the local environment.' })
  }
  if (!ordersConfigured || !notificationsConfigured || !process.env.STRIPE_WEBHOOK_SECRET) {
    return response.status(503).json({ error: 'Checkout needs the order database, webhook secret, and email settings configured.' })
  }

  const items = request.body?.items
  const details = request.body?.customer
  const email = typeof details?.email === 'string' ? details.email.trim() : ''
  const phone = typeof details?.phone === 'string' ? details.phone.trim() : ''
  const pickupDate = pickupDateValue(details?.pickupDate)
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ error: 'Please enter a valid contact email.' })
  }
  if (!/^\+?[\d ()-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15 || phone.length > 30) {
    return response.status(400).json({ error: 'Please enter a valid contact number.' })
  }
  if (!pickupDate) {
    return response.status(400).json({ error: 'Enter a valid upcoming pickup date in DD/MM/YYYY. We are closed on Mondays.' })
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > productsById.size) {
    return response.status(400).json({ error: 'Your cart is empty or invalid.' })
  }

  const seenProductIds = new Set()
  const lineItems = []
  const orderItems = []

  for (const item of items) {
    const product = productsById.get(item?.id)
    if (!product || seenProductIds.has(item.id)) {
      return response.status(400).json({ error: 'Your cart contains an invalid item.' })
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return response.status(400).json({ error: 'Each item quantity must be between 1 and 99.' })
    }

    seenProductIds.add(item.id)
    orderItems.push({ id: product.id, name: product.name, priceInCents: product.priceInCents, quantity: item.quantity })
    lineItems.push({
      price_data: {
        currency: 'sgd',
        product_data: { name: product.name },
        unit_amount: product.priceInCents,
      },
      quantity: item.quantity,
    })
  }

  let orderId
  try {
    orderId = await createPendingOrder(orderItems, { email, phone, pickupDate })
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: email,
      name_collection: { individual: { enabled: true, optional: false } },
      metadata: { fulfillment_type: 'pickup', order_id: orderId },
      custom_text: {
        submit: {
          message: 'Please collect your order at 8 Mattar Rd, Level 2 @ Pitchside Social, Singapore 387727.',
        },
      },
      success_url: `${appUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?checkout=cancelled`,
    })

    await attachCheckoutSession(orderId, session.id)
    return response.json({ url: session.url })
  } catch (error) {
    if (orderId) await markCheckoutFailed(orderId).catch(() => {})
    console.error('Could not create Stripe Checkout Session:', error.message)
    return response.status(502).json({ error: 'Stripe could not start checkout. Please try again shortly.' })
  }
})

app.get('/api/checkout-session', async (request, response) => {
  if (!stripe) {
    return response.status(503).json({ error: 'Payment confirmation is not configured yet.' })
  }

  const sessionId = request.query.session_id
  if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) {
    return response.status(400).json({ error: 'A valid Checkout Session ID is required.' })
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    return response.json({ paymentStatus: session.payment_status })
  } catch (error) {
    console.warn('Could not retrieve Stripe Checkout Session:', error.message)
    return response.status(404).json({ error: 'We could not find that checkout session.' })
  }
})

app.use(express.static(path.join(projectDirectory, 'dist')))
app.get(/^(?!\/api\/).*/, (_request, response, next) => {
  response.sendFile(path.join(projectDirectory, 'dist', 'index.html'), (error) => {
    if (error) next()
  })
})

await initializeOrders()
const notificationTimer = setInterval(() => {
  void deliverNotifications().catch((error) => console.error('Notification worker failed:', error.message))
}, 15_000)
notificationTimer.unref()
void deliverNotifications().catch((error) => console.error('Notification worker failed:', error.message))

app.listen(port, '0.0.0.0', () => {
  console.info(`Autumn's Bakehouse server listening on port ${port}`)
})
