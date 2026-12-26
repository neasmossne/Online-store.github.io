<script setup>
import { ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'

const sent = ref(false)
const form = ref({ name: '', email: '', topic: 'Order question', message: '' })

function sendMessage() {
  sent.value = true
  form.value = { name: '', email: '', topic: 'Order question', message: '' }
}
</script>

<template>
  <main class="help-page">
    <header class="help-heading">
      <h1 class="serif">A little help,<br><i>with a lot of care.</i></h1>
      <p>Questions, curiosities, or just a hello — we're all ears.</p>
    </header>

    <section class="help-grid">
      <div class="help-left">
        <span class="eyebrow">The helpful bits</span>
        <h2 class="serif">Frequently asked</h2>
        <details><summary>How long does delivery take?</summary><p>Standard delivery takes 2–4 business days. Express delivery arrives the next business day.</p></details>
        <details><summary>What is your return policy?</summary><p>Eligible pieces can be returned within 30 days of delivery.</p></details>
        <details><summary>How do I find my size?</summary><p>Choose a size on the product page and use the size guide before adding it to your bag.</p></details>
        <details><summary>How can I track my order?</summary><p>Open My orders from your account to view the latest status.</p></details>
        <aside class="size-guide"><strong>A quick size guide</strong><p>Our pieces are designed with a relaxed, true-to-size fit. When in doubt, size up for an easy feel or reach out and we'll help.</p></aside>
      </div>

      <div class="help-right">
        <span class="eyebrow">A note to our team</span>
        <h2 class="serif">Let's talk.</h2>
        <p>We usually get back within one business day.</p>
        <form @submit.prevent="sendMessage">
          <label>Your name<input v-model="form.name" class="field" required></label>
          <label>Email address<input v-model="form.email" class="field" type="email" required></label>
          <label>What can we help with?<select v-model="form.topic" class="field"><option>Order question</option><option>Delivery</option><option>Returns</option><option>Product question</option></select></label>
          <label>Your message<textarea v-model="form.message" class="field" rows="5" required></textarea></label>
          <button class="send" type="submit">Send your note <ArrowRight :size="14"></ArrowRight></button>
        </form>
        <p v-if="sent" class="sent" role="status">Thank you. Your note has been sent.</p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.help-page{background:#fff;min-height:720px}
.help-heading{text-align:center;padding:38px 20px 54px;border-bottom:1px solid #eee}
.help-heading h1{font-size:44px;line-height:1.02;font-weight:500;margin:0 0 16px}.help-heading h1 i{font-weight:500}.help-heading p{font-size:11px;color:#77786e;margin:0}
.help-grid{display:grid;grid-template-columns:1fr 1fr;max-width:1050px;margin:0 auto;padding:58px 25px 70px;gap:90px}
.help-left h2,.help-right h2{font-size:31px;font-weight:500;margin:13px 0 26px}
.help-grid details{border-bottom:1px solid #dfdfda;padding:12px 0}.help-grid summary{cursor:pointer;font-size:11px;font-weight:700}.help-grid details p{font-size:11px;line-height:1.7;color:#77786e;padding:10px 18px 2px}
.size-guide{margin-top:28px;padding:18px 20px;background:#fafaf7;border:1px solid #e9e9e3}.size-guide strong{font-size:10px;text-transform:uppercase;letter-spacing:.08em}.size-guide p{font-size:10px;line-height:1.7;color:#77786e;margin:7px 0 0}
.help-right>p{font-size:10px;color:#77786e;margin:-18px 0 20px}.help-right form{display:flex;flex-direction:column;gap:14px}.help-right label{display:flex;flex-direction:column;gap:6px;font-size:9px;color:#77786e}.help-right .field{font-size:11px;background:#fafaf7;border-color:#e5e5df}.send{height:42px;border:0;background:#25251f;color:#fff;text-transform:uppercase;font-size:9px;letter-spacing:.08em;display:flex;align-items:center;justify-content:center;gap:8px}.sent{color:#5e6650!important;font-weight:700;margin:12px 0 0!important}
@media(max-width:750px){.help-grid{grid-template-columns:1fr;gap:48px;padding-top:42px}.help-heading h1{font-size:38px}}
</style>
