<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/auth'
const auth = useAuthStore()
const router = useRouter()
const form = reactive({ email: '', password: '' })
const error = ref('')
const submitting = ref(false)
async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await auth.signInAdmin(form.email, form.password)
    await router.push('/admin/products')
  }
  catch (issue) { error.value = issue.message }
  finally { submitting.value = false }
}
</script>
<template>
  <main class="login-page">
    <header class="login-header">
      <RouterLink to="/" class="wordmark">Online-Store<span>.</span></RouterLink>
      <span class="access-badge"><ShieldCheck :size="15" /> Admin access</span>
    </header>
    <section class="login-layout">
      <div class="login-intro">
        <span class="eyebrow">Your store, thoughtfully managed</span>
        <h1 class="serif">Make every<br>detail count.</h1>
        <p>Sign in to care for your collection, keep products up to date, and make the store your own.</p>
        <div class="intro-note"><span></span> A secure space for your store</div>
      </div>
      <form class="login-card" @submit.prevent="submit">
        <div class="lock-mark"><LockKeyhole :size="19" /></div>
        <span class="eyebrow">Studio dashboard</span>
        <h2 class="serif">Welcome back.</h2>
        <p class="form-intro">Enter your administrator account details to continue.</p>
        <label for="admin-email">Email address<input id="admin-email" v-model="form.email" class="field" type="email" required autocomplete="username" placeholder="you@example.com"></label>
        <label for="admin-password">Password<input id="admin-password" v-model="form.password" class="field" type="password" required autocomplete="current-password" placeholder="Enter your password"></label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn" type="submit" :disabled="submitting">{{ submitting ? 'Signing in...' : 'Sign in to dashboard' }}<span aria-hidden="true">→</span></button>
        <small>Use a Supabase Auth account assigned the admin role.</small>
      </form>
    </section>
    <footer class="login-footer">
      <RouterLink to="/"><ArrowLeft :size="14" /> Return to the store</RouterLink>
      <span>Online-Store · Admin</span>
    </footer>
  </main>
</template>
<style scoped>
.login-page{min-height:100vh;padding:28px clamp(22px,6vw,88px);display:flex;flex-direction:column;background:radial-gradient(ellipse at 18% 50%,#e8e7dd 0,transparent 36%),#f5f4ef;color:#25251f}
.login-header,.login-footer{width:min(1240px,100%);margin:0 auto;display:flex;align-items:center;justify-content:space-between}
.wordmark{font:600 27px "Playfair Display",serif;letter-spacing:-1px}.wordmark span{color:#c1775c}
.access-badge{display:flex;align-items:center;gap:8px;padding:9px 13px;border:1px solid #deddd5;border-radius:30px;color:#62635b;font-size:10px;letter-spacing:.08em;text-transform:uppercase}
.login-layout{width:min(1050px,100%);margin:auto;display:grid;grid-template-columns:1fr 440px;align-items:center;gap:clamp(50px,10vw,145px);padding:75px 0}
.login-intro{max-width:480px}.eyebrow{color:#77786e}.login-intro h1{font-size:clamp(50px,6vw,76px);line-height:1.04;font-weight:500;letter-spacing:-.04em;margin:20px 0}.login-intro>p{max-width:390px;color:#707168;font-size:14px;line-height:1.8}
.intro-note{display:flex;align-items:center;gap:10px;margin-top:50px;color:#77786e;font-size:11px}.intro-note span{width:28px;height:1px;background:#c1775c}
.login-card{width:100%;padding:42px;background:#fff;border:1px solid #ebeae4;box-shadow:0 22px 65px #25251f0d}
.lock-mark{width:42px;height:42px;margin-bottom:24px;display:grid;place-items:center;background:#f3f2ec;color:#5e6650;border-radius:50%}
.login-card h2{font-size:34px;font-weight:500;margin:9px 0}.form-intro{font-size:12px;color:#77786e;margin:0 0 28px}
.login-card label{display:block;margin:17px 0;color:#575850;font-size:11px;font-weight:600}.login-card .field{margin-top:8px;padding:14px;border-color:#e1e0d9;font-size:12px}.login-card .field::placeholder{color:#a1a198}.login-card .field:focus{border-color:#5e6650}
.login-card .btn{width:100%;justify-content:space-between;margin-top:7px;padding:15px 17px;font-size:10px}.login-card .btn:disabled{opacity:.65;cursor:wait}.login-card small{display:block;margin-top:19px;color:#898a80;text-align:center;font-size:10px;line-height:1.6}
.error{padding:11px 13px;background:#fbefeb;color:#a34835;font-size:11px;line-height:1.5}
.login-footer{padding-top:18px;border-top:1px solid #deddd5;color:#77786e;font-size:10px}.login-footer a{display:flex;align-items:center;gap:7px}
@media(max-width:800px){.login-layout{grid-template-columns:1fr 400px;gap:35px}.login-card{padding:32px}.login-intro h1{font-size:52px}}
@media(max-width:640px){.login-page{padding:20px;min-height:100svh}.wordmark{font-size:23px}.access-badge{font-size:9px;padding:8px 10px}.login-layout{grid-template-columns:1fr;gap:30px;padding:55px 0 45px}.login-intro h1{font-size:47px;margin:12px 0}.login-intro>p{font-size:12px;line-height:1.7}.intro-note{margin-top:20px}.login-card{padding:27px 23px}.login-card h2{font-size:29px}.login-footer{font-size:9px}}
</style>
