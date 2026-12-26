<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { createOrder } from '../../services/orderService'
import { t } from '../../i18n'
import { getDeliveryFees, isFreeStandardDelivery } from '../../services/deliveryService'
import QRCode from 'qrcode'
const router = useRouter()
const cart = useCartStore()
const method = ref('cod')
const card = ref('')
const error = ref('')
const customer = JSON.parse(sessionStorage.getItem('maison-checkout') || '{}')
const deliveryFees = getDeliveryFees(customer.city)
const total = computed(() => cart.subtotal + (customer.delivery === 'express' ? deliveryFees.express : isFreeStandardDelivery(cart.count) ? 0 : deliveryFees.standard))
const qrDataUrl = ref('')
const qrError = ref('')

function emvTag(tag, value) {
  return `${tag}${String(value.length).padStart(2, '0')}${value}`
}

function crc16(payload) {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    const byte = payload.charCodeAt(i)
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1)
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

function generateKhqrPayload() {
  const accountId = import.meta.env.VITE_BAKONG_ACCOUNT_ID
  const accountInformation = import.meta.env.VITE_BAKONG_ACCOUNT_INFORMATION
  const currency = String(import.meta.env.VITE_BAKONG_CURRENCY || 'USD').toUpperCase()
  const totalAmount = Number(total.value)
  const amount = currency === 'KHR'
    ? String(Math.round(totalAmount))
    : (Number.isInteger(totalAmount) ? String(totalAmount) : totalAmount.toFixed(2))
  const guid = `0016${accountId}`
  const accountInfo = accountInformation ? emvTag('01', accountInformation) : ''
  const globalUniqueIdentifier = emvTag('29', `${guid}${accountInfo}`)
  const merchantName = 'Online-Store'
  const merchantCity = 'Phnom Penh'
  const additionalData = [
    emvTag('01', `OS-${Date.now()}`),
    emvTag('03', 'Online-Store')
  ].join('')

  const payload = [
    emvTag('00', '01'),
    emvTag('01', '12'),
    globalUniqueIdentifier,
    emvTag('52', '5999'),
    emvTag('53', currency === 'KHR' ? '116' : '840'),
    emvTag('54', amount),
    emvTag('58', 'KH'),
    emvTag('59', merchantName),
    emvTag('60', merchantCity),
    emvTag('62', additionalData),
    '6304'
  ].join('')

  return `${payload}${crc16(payload)}`
}

async function generateBakongQr() {
  qrError.value = ''
  qrDataUrl.value = ''
  if (method.value !== 'aba') return

  const accountId = import.meta.env.VITE_BAKONG_ACCOUNT_ID
  if (!accountId) {
    qrError.value = 'Bakong account is not configured.'
    return
  }

  try {
    const qrPayload = generateKhqrPayload()
    qrDataUrl.value = await QRCode.toDataURL(qrPayload, {
      width: 220,
      margin: 1,
      color: { dark: '#25251f', light: '#ffffff' }
    })
  } catch (issue) {
    qrError.value = issue.message || 'Unable to generate KHQR'
  }
}

watch([method, total], generateBakongQr, { immediate: true })

function placeOrder() {
  if (!cart.items.length) { router.push('/shop'); return }
  if (method.value === 'card' && card.value.replace(/\s/g, '').length < 12) { error.value = t('payment.invalidCard'); return }
  const order = createOrder({ items: [...cart.items], customer, total: total.value, payment: method.value === 'cod' ? 'Cash on delivery' : method.value === 'aba' ? 'ABA / KHQR' : 'Card' })
  cart.clear()
  sessionStorage.removeItem('maison-checkout')
  router.push(`/order-confirmation/${order.id}`)
}
</script>
<template>
  <div class="container payment-page"><div class="payment-head"><span class="eyebrow">{{ t('payment.step') }}</span><h1 class="serif">{{ t('payment.title') }}</h1><p>{{ t('payment.intro') }}</p></div><div class="payment-grid"><section><div class="methods"><button :class="{ selected: method === 'cod' }" @click="method = 'cod'"><span class="radio"></span><span><strong>{{ t('payment.cash') }}</strong><small>{{ t('payment.cashDetails') }}</small></span><b>COD</b></button><button :class="{ selected: method === 'aba' }" @click="method = 'aba'"><span class="radio"></span><span><strong>ABA / KHQR</strong><small>{{ t('payment.abaDetails') }}</small></span><b class="aba">ABA</b></button><button :class="{ selected: method === 'card' }" @click="method = 'card'"><span class="radio"></span><span><strong>{{ t('payment.card') }}</strong><small>{{ t('payment.cardDetails') }}</small></span><b>▰</b></button></div><div v-if="method === 'card'" class="card-input"><label>{{ t('payment.cardNumber') }}<input v-model="card" class="field" inputmode="numeric" placeholder="0000 0000 0000 0000"></label></div><div v-if="method === 'aba'" class="khqr"><img v-if="qrDataUrl" class="qr-image" :src="qrDataUrl" alt="Bakong KHQR payment code"><div v-else class="qr">▦</div><span v-if="qrError" class="error">{{ qrError }}</span><span v-else>{{ t('payment.abaDetails') }}</span></div><p v-if="error" class="error">{{ error }}</p><button class="btn place-order" @click="placeOrder">{{ t('payment.placeOrder') }} · ${{ total.toFixed(2) }}</button><RouterLink to="/checkout" class="back">← {{ t('payment.back') }}</RouterLink><p class="secure">🔒 {{ t('payment.protected') }}</p></section><aside><span class="eyebrow">{{ t('payment.yourTotal') }}</span><strong class="serif">${{ total.toFixed(2) }}</strong><span>{{ cart.count }} {{ t('payment.items') }} · {{ customer.delivery === 'express' ? t('payment.express') : t('payment.standard') }}</span></aside></div></div>
</template>
<style scoped>
.payment-page{padding:50px 0 90px}.payment-head{text-align:center}.payment-head h1{font-size:42px;font-weight:500;margin:8px}.payment-head p{font-size:12px;color:#777;margin:0}.payment-grid{display:grid;grid-template-columns:1fr 280px;gap:70px;max-width:870px;margin:42px auto}.methods{border:1px solid #e5e4de}.methods button{display:flex;align-items:center;text-align:left;gap:13px;padding:17px;width:100%;background:#fff;border:0;border-bottom:1px solid #e9e8e2}.methods button:last-child{border-bottom:0}.methods button.selected{background:#f8f7f3}.radio{height:15px;width:15px;border:1px solid #bcbdb3;border-radius:50%;position:relative}.selected .radio:after{content:"";position:absolute;inset:3px;border-radius:50%;background:#5e6650}.methods button span:nth-child(2){display:flex;flex-direction:column;gap:5px;flex:1}.methods strong{font-size:12px;font-weight:600}.methods small{font-size:10px;color:#777}.methods b{font-size:11px}.methods .aba{color:#1767a9}.card-input{margin-top:20px}.card-input label{font-size:10px;color:#777}.card-input input{margin-top:7px}.khqr{display:flex;align-items:center;gap:15px;background:#f7f5f0;padding:15px;margin-top:15px;font-size:10px;color:#666}.qr{width:65px;height:65px;background:white;display:grid;place-items:center;font-size:48px}.qr-image{width:220px;height:220px;background:white}.place-order{width:100%;margin-top:22px}.back{display:block;text-align:center;font-size:11px;margin:15px}.secure{text-align:center;color:#777;font-size:9px}.payment-grid aside{background:#f7f5f0;padding:24px;height:max-content;display:flex;flex-direction:column;gap:12px}.payment-grid aside strong{font-size:34px;font-weight:500}.payment-grid aside span:last-child{font-size:10px;color:#777}.error{color:#a34835;font-size:11px}
@media(max-width:700px){.payment-page{padding-top:34px}.payment-grid{grid-template-columns:1fr;gap:25px;margin-top:28px}.payment-grid aside{order:-1}}
</style>
