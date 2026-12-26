<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useAuthStore } from '../../stores/auth'
import { localizeProduct, t } from '../../i18n'
import { getDeliveryFees, isFreeStandardDelivery } from '../../services/deliveryService'
const cart = useCartStore()
const auth = useAuthStore()
const router = useRouter()
const error = ref('')
const form = reactive({
  name: auth.user?.name || '',
  email: auth.user?.email || '',
  phone: '',
  address: '',
  city: '',
  delivery: 'standard',
})
const fees = getDeliveryFees(form.city)
const formatFee = (fee) => `$${Number(fee).toFixed(2)}`
function continueToPayment() {
  if (!cart.items.length) { router.push('/shop'); return }
  sessionStorage.setItem('maison-checkout', JSON.stringify(form))
  error.value = ''
  router.push('/payment')
}
</script>
<template>
  <div class="container checkout-page"><div class="checkout-head"><h1 class="serif">{{ t('checkout.deliveryDetails') }}</h1><div class="steps"><span class="active">{{ t('checkout.deliveryStep') }}</span><span>{{ t('checkout.paymentStep') }}</span><span>{{ t('checkout.confirmationStep') }}</span></div></div>
    <div class="checkout-grid"><form class="checkout-form" @submit.prevent="continueToPayment"><h2>{{ t('checkout.sendTo') }}</h2><div class="form-grid"><label>{{ t('checkout.fullName') }}<input v-model.trim="form.name" class="field" required autocomplete="name"></label><label>{{ t('checkout.phone') }}<input v-model.trim="form.phone" type="tel" class="field" required autocomplete="tel"></label><label>{{ t('checkout.city') }}<input v-model.trim="form.city" class="field" required></label><label>{{ t('checkout.address') }}<input v-model.trim="form.address" class="field" required autocomplete="street-address"></label></div><h2 class="delivery-title">{{ t('checkout.chooseDelivery') }}</h2><label class="delivery-option"><input v-model="form.delivery" type="radio" value="standard"><span><strong>{{ t('checkout.standard') }}</strong><small>{{ t('checkout.standardTime') }}</small></span><b>{{ isFreeStandardDelivery(cart.count) ? t('checkout.free') : formatFee(getDeliveryFees(form.city).standard) }}</b></label><label class="delivery-option"><input v-model="form.delivery" type="radio" value="express"><span><strong>{{ t('checkout.express') }}</strong><small>{{ t('checkout.expressTime') }}</small></span><b>{{ formatFee(getDeliveryFees(form.city).express) }}</b></label><p v-if="error" class="error">{{ error }}</p><button class="btn continue">{{ t('checkout.continuePayment') }} →</button><RouterLink to="/cart" class="back">← {{ t('checkout.returnBag') }}</RouterLink></form>
      <aside class="order-summary"><h2 class="serif">{{ t('checkout.inBag') }}</h2><div v-for="item in cart.items" :key="`${item.id}-${item.size}`" class="mini-item"><span>{{ item.quantity }} × {{ localizeProduct(item, 'name') }} <small>({{ item.size }})</small></span><strong>${{ (item.price * item.quantity).toFixed(2) }}</strong></div><div class="mini-line"><span>{{ t('cart.delivery') }}</span><span>{{ formatFee(form.delivery === 'express' ? getDeliveryFees(form.city).express : (isFreeStandardDelivery(cart.count) ? 0 : getDeliveryFees(form.city).standard)) }}</span></div><div class="mini-line total"><strong>{{ t('cart.total') }}</strong><strong>${{ (cart.subtotal + (form.delivery === 'express' ? getDeliveryFees(form.city).express : isFreeStandardDelivery(cart.count) ? 0 : getDeliveryFees(form.city).standard)).toFixed(2) }}</strong></div><p>{{ t('checkout.secure') }}</p></aside></div>
  </div>
</template>
<style scoped>
.checkout-page{padding:50px 0 80px}.checkout-head{text-align:center}.checkout-head h1{font-size:40px;font-weight:500;margin:8px 0 22px}.steps{display:flex;justify-content:center;gap:38px;border-bottom:1px solid #e9e8e2;padding-bottom:17px;color:#aaa;font-size:9px;letter-spacing:.08em}.steps .active{color:#5e6650}.checkout-grid{display:grid;grid-template-columns:1fr 330px;gap:70px;max-width:1040px;margin:42px auto 0}.checkout-form h2{font-size:15px;font-weight:600;margin:0 0 18px}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.form-grid label{font-size:10px;color:#777;display:flex;flex-direction:column;gap:7px}.form-grid .wide{grid-column:span 2}.field{font-size:12px}.delivery-title{margin-top:34px!important}.delivery-option{display:flex;align-items:center;gap:12px;border:1px solid #e5e4de;padding:13px;margin:9px 0;font-size:11px}.delivery-option input{accent-color:#5e6650}.delivery-option span{display:flex;flex-direction:column;gap:4px;flex:1}.delivery-option small{font-size:10px;color:#777}.delivery-option b{font-weight:500}.continue{width:100%;margin-top:17px}.back{display:block;text-align:center;margin:15px;font-size:11px}.order-summary{background:#f7f5f0;padding:23px;height:max-content}.order-summary h2{font-size:24px;font-weight:500;margin:0 0 20px}.mini-item,.mini-line{display:flex;justify-content:space-between;gap:12px;font-size:10px;margin:14px 0}.mini-item strong,.mini-line strong{white-space:nowrap}.mini-item small,.order-summary>p{color:#777;font-size:9px}.mini-line{padding-top:13px;border-top:1px solid #e2e1da}.mini-line.total{font-size:14px}.order-summary>p{text-align:center}
@media(max-width:800px){.checkout-grid{grid-template-columns:1fr;gap:27px;margin-top:30px}.steps{gap:10px;font-size:8px}.checkout-page{padding-top:35px}}
</style>
