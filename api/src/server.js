import axios from 'axios'
import cors from 'cors'
import express from 'express'
import { create } from 'xmlbuilder2'

const app = express()
const port = Number(process.env.PORT || 3000)
const shopUrl = (process.env.PRESTASHOP_URL || 'http://localhost:8080').replace(/\/$/, '')
const wsKey = process.env.PRESTASHOP_WS_KEY || ''
const shopHost = process.env.PRESTASHOP_HOST || 'localhost:8080'

app.use(cors({ origin: process.env.CORS_ORIGIN || true }))
app.use(express.json({ limit: '1mb' }))

const client = axios.create({
  baseURL: `${shopUrl}/api`,
  timeout: 12000,
  auth: wsKey ? { username: wsKey, password: '' } : undefined,
  headers: { Accept: 'application/json', Host: shopHost }
})

const requireKey = (res) => {
  if (wsKey) return true
  res.status(503).json({ code: 'PRESTASHOP_WS_KEY_MISSING', message: 'PrestaShop Webservice ключът не е конфигуриран.' })
  return false
}

const apiError = (res, error) => {
  const status = error.response?.status || 502
  const detail = error.response?.data?.errors || error.response?.data?.message || error.message
  res.status(status).json({ code: 'PRESTASHOP_API_ERROR', message: 'PrestaShop Webservice заявката не успя.', detail })
}

app.get(['/health', '/api/health'], (_req, res) => res.json({ status: 'ok', prestashop: Boolean(wsKey) ? 'configured' : 'missing-key' }))

app.get('/api/products', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { data } = await client.get('/products', { params: { output_format: 'JSON', display: 'full' } })
    res.json(data)
  } catch (error) { apiError(res, error) }
})

app.get('/api/products/:id', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { data } = await client.get(`/products/${encodeURIComponent(req.params.id)}`, { params: { output_format: 'JSON' } })
    res.json(data)
  } catch (error) { apiError(res, error) }
})

app.post('/api/customers', async (req, res) => {
  if (!requireKey(res)) return
  const { firstname, lastname, email, password } = req.body
  if (!firstname || !lastname || !email || !password) return res.status(422).json({ message: 'Името, email-ът и паролата са задължителни.' })
  try {
    const xml = create({ version: '1.0' }).ele('prestashop').ele('customer')
      .ele('firstname').txt(firstname).up().ele('lastname').txt(lastname).up().ele('email').txt(email).up()
      .ele('passwd').txt(password).up().ele('active').txt('1').up().up().end({ prettyPrint: false })
    const { data } = await client.post('/customers', xml, { headers: { 'Content-Type': 'application/xml' }, params: { output_format: 'JSON' } })
    res.status(201).json(data)
  } catch (error) { apiError(res, error) }
})

app.post('/api/carts', async (req, res) => {
  if (!requireKey(res)) return
  const { id_customer = 0, id_address_delivery, id_address_invoice, products = [] } = req.body
  if (!id_address_delivery || !id_address_invoice || !products.length) return res.status(422).json({ message: 'Адресите и продуктите са задължителни.' })
  try {
    const cart = create({ version: '1.0' }).ele('prestashop').ele('cart')
      .ele('id_customer').txt(id_customer).up().ele('id_address_delivery').txt(id_address_delivery).up()
      .ele('id_address_invoice').txt(id_address_invoice).up().ele('associations').ele('cart_rows')
    products.forEach(({ id_product, quantity }) => cart.ele('cart_row').ele('id_product').txt(id_product).up().ele('quantity').txt(quantity).up().up())
    const xml = cart.up().up().end({ prettyPrint: false })
    const { data } = await client.post('/carts', xml, { headers: { 'Content-Type': 'application/xml' }, params: { output_format: 'JSON' } })
    res.status(201).json(data)
  } catch (error) { apiError(res, error) }
})

app.post('/api/checkout', async (req, res) => {
  if (!requireKey(res)) return
  const { id_cart, id_customer, id_currency = 1, id_lang = 2, module = 'bankwire', payment_method = 'Bank wire', total_paid, total_paid_real } = req.body
  if (!id_cart || !id_customer || !total_paid) return res.status(422).json({ message: 'Количката, клиентът и сумата са задължителни.' })
  try {
    const xml = create({ version: '1.0' }).ele('prestashop').ele('order')
      .ele('id_address_delivery').txt(req.body.id_address_delivery).up().ele('id_address_invoice').txt(req.body.id_address_invoice).up()
      .ele('id_cart').txt(id_cart).up().ele('id_currency').txt(id_currency).up().ele('id_lang').txt(id_lang).up()
      .ele('id_customer').txt(id_customer).up().ele('module').txt(module).up().ele('payment').txt(payment_method).up()
      .ele('total_paid').txt(total_paid).up().ele('total_paid_real').txt(total_paid_real || total_paid).up()
      .ele('total_products').txt(total_paid).up().ele('total_products_wt').txt(total_paid).up().ele('valid').txt('1').up().up().end({ prettyPrint: false })
    const { data } = await client.post('/orders', xml, { headers: { 'Content-Type': 'application/xml' }, params: { output_format: 'JSON' } })
    res.status(201).json(data)
  } catch (error) { apiError(res, error) }
})

app.listen(port, () => console.log(`BYTEBOARD API listening on :${port}`))
