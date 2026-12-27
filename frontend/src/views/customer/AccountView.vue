<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Copy, Eye, EyeOff } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/auth'
import { t } from '../../i18n'
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const mode = ref('login')
const error = ref('')
const success = ref('')
const submitting = ref(false)
const passwordVisible = ref(false)
const confirmPasswordVisible = ref(false)
const passwordCopied = ref(false)
const form = reactive({ fullName: '', email: '', password: '', confirmPassword: '' })
const profile = reactive({ fullName: '', email: '', phone: '', address: '' })
const profileSaving = ref(false)
const profileSuccess = ref('')
function localizeError(issue) {
  if (issue.message === 'Please enter your full name.') return 'account.fullNameRequired'
  if (issue.message === 'Password must be at least 8 characters.') return 'account.passwordTooShort'
  if (issue.message === 'Passwords do not match.') return 'account.passwordsDoNotMatch'
  if (issue.message === 'Please enter a valid Gmail address.') return 'account.validGmail'
  return issue.message
}
function errorText(message) {
  return message.startsWith('error.') || message.startsWith('account.') ? t(message) : message
}
function toggleMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  error.value = ''
  success.value = ''
  passwordVisible.value = false
  confirmPasswordVisible.value = false
  passwordCopied.value = false
  form.confirmPassword = ''
}
onMounted(async () => {
  await auth.ensureCustomerSession()
  if (auth.isLoggedIn) {
    const savedProfile = JSON.parse(localStorage.getItem('fashion-profile') || '{}')
    profile.fullName = auth.user.name || savedProfile.fullName || ''
    profile.email = auth.user.email || savedProfile.email || ''
    profile.phone = auth.user.phone || savedProfile.phone || ''
    profile.address = auth.user.address || savedProfile.address || ''
  }
  if (auth.isLoggedIn && typeof route.query.redirect === 'string') {
    await router.replace(route.query.redirect)
  }
})
async function copyPassword() {
  if (!form.password) return
  try {
    await navigator.clipboard.writeText(form.password)
  } catch {
    const input = document.createElement('textarea')
    input.value = form.password
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    input.remove()
  }
  passwordCopied.value = true
  window.setTimeout(() => { passwordCopied.value = false }, 1500)
}
async function submit() {
  error.value = ''; success.value = ''
  submitting.value = true
  try {
    if (mode.value === 'login') {
      await auth.signIn(form.email, form.password)
      success.value = t('account.signedIn')
    } else {
      await auth.signUp(form.fullName, form.email, form.password, form.confirmPassword)
      success.value = t('account.signedIn')
    }
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    if (redirect) await router.replace(redirect)
  } catch (issue) { error.value = localizeError(issue) }
  finally { submitting.value = false }
}
async function signOut() {
  error.value = ''
  try { await auth.signOut() }
  catch (issue) { error.value = localizeError(issue) }
}
async function saveProfile() {
  error.value = ''
  profileSuccess.value = ''
  profileSaving.value = true
  try {
    await auth.updateCustomerProfile(profile.fullName, profile.phone, profile.address)
    localStorage.setItem('fashion-profile', JSON.stringify({
      fullName: profile.fullName.trim(),
      email: profile.email,
      phone: profile.phone.trim(),
      address: profile.address.trim(),
    }))
    profile.fullName = auth.user.name
    profileSuccess.value = t('account.profileUpdated')
  } catch (issue) {
    error.value = localizeError(issue)
  } finally {
    profileSaving.value = false
  }
}
</script>
<template>
  <div class="container account-page">
    <div v-if="auth.isLoggedIn" class="welcome">
      <span class="eyebrow">{{ t('account.eyebrow') }}</span>
      <h1 class="serif">{{ t('account.hello', { name: auth.user.name }) }}</h1>
      <p class="muted">{{ t('account.glad') }}</p>
      <form class="profile-form" @submit.prevent="saveProfile">
        <h2 class="serif">{{ t('account.profileTitle') }}</h2>
        <label>{{ t('account.fullName') }}<input v-model.trim="profile.fullName" type="text" class="field" required minlength="2" autocomplete="name"></label>
        <label>{{ t('account.email') }}<input v-model="profile.email" type="email" class="field" readonly autocomplete="email"></label>
        <label>{{ t('account.phone') }}<input v-model.trim="profile.phone" type="tel" class="field" autocomplete="tel"></label>
        <label>{{ t('account.address') }}<textarea v-model.trim="profile.address" class="field profile-address" rows="3" autocomplete="street-address"></textarea></label>
        <p v-if="error" class="message error">{{ errorText(error) }}</p>
        <p v-if="profileSuccess" class="message">{{ profileSuccess }}</p>
        <button class="btn profile-save" :disabled="profileSaving">{{ profileSaving ? t('account.pleaseWait') : t('account.saveProfile') }}</button>
      </form>
      <div class="account-links"><RouterLink to="/my-orders">{{ t('account.orders') }} <span>→</span></RouterLink><RouterLink to="/wishlist">{{ t('account.saved') }} <span>→</span></RouterLink></div>
      <div class="account-actions"><RouterLink to="/" class="btn">{{ t('account.shopNow') }}</RouterLink><button class="btn btn-outline" @click="signOut">{{ t('account.signOut') }}</button></div>
    </div>
    <div v-else class="auth-card">
      <h1 class="serif">{{ mode === 'login' ? t('account.welcome') : t('account.makeHome') }}</h1>
      <p v-if="mode === 'login'" class="muted">{{ t('account.signinIntro') }}</p>
      <form @submit.prevent="submit">
        <label v-if="mode === 'register'">{{ t('account.fullName') }}<input v-model.trim="form.fullName" type="text" class="field" required minlength="2" autocomplete="name"></label>
        <label>{{ t('account.email') }}<input v-model.trim="form.email" type="email" class="field" required autocomplete="email"></label>
        <label>
          {{ t('account.password') }}
          <div class="password-field">
            <input v-model="form.password" :type="passwordVisible ? 'text' : 'password'" class="field" required :minlength="mode === 'register' ? 8 : 1" :autocomplete="mode === 'register' ? 'new-password' : 'current-password'">
            <button type="button" class="password-action" :aria-label="passwordVisible ? t('account.hidePassword') : t('account.showPassword')" :title="passwordVisible ? t('account.hidePassword') : t('account.showPassword')" @click="passwordVisible = !passwordVisible">
              <EyeOff v-if="passwordVisible" :size="18" />
              <Eye v-else :size="18" />
            </button>
            <button type="button" class="password-action copy-action" :aria-label="t('account.copyPassword')" :title="t('account.copyPassword')" :disabled="!form.password" @click="copyPassword">
              <Copy :size="17" />
            </button>
          </div>
        </label>
        <small v-if="passwordCopied" class="copied-note">{{ t('account.passwordCopied') }}</small>
        <small v-if="mode === 'register'" class="password-note">{{ t('account.passwordMinimum') }}</small>
        <label v-if="mode === 'register'">
          {{ t('account.confirmPassword') }}
          <div class="password-field confirm-password-field">
            <input v-model="form.confirmPassword" :type="confirmPasswordVisible ? 'text' : 'password'" class="field" required minlength="8" autocomplete="new-password">
            <button type="button" class="password-action" :aria-label="confirmPasswordVisible ? t('account.hidePassword') : t('account.showPassword')" :title="confirmPasswordVisible ? t('account.hidePassword') : t('account.showPassword')" @click="confirmPasswordVisible = !confirmPasswordVisible">
              <EyeOff v-if="confirmPasswordVisible" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </div>
        </label>
        <small v-if="mode === 'register' && form.confirmPassword && form.confirmPassword !== form.password" class="message error">{{ t('account.passwordsDoNotMatch') }}</small>
        <p v-if="error" class="message error">{{ errorText(error) }}</p><p v-if="success" class="message">{{ success }}</p>
        <button class="btn" :disabled="submitting">{{ submitting ? t('account.pleaseWait') : mode === 'login' ? t('account.signIn') : t('account.create') }}</button>
      </form>
      <p class="switch">{{ mode === 'login' ? t('account.newHere') : t('account.already') }} <button @click="toggleMode">{{ mode === 'login' ? t('account.create') : t('account.signIn') }}</button></p>
    </div>
  </div>
</template>
<style scoped>
.account-page{padding:68px 18px 90px;display:grid;place-items:center}.auth-card,.welcome{width:min(440px,100%);background:#f7f5f0;padding:38px}.auth-card h1,.welcome h1{font-size:37px;font-weight:500;margin:10px 0}.auth-card>p,.welcome>p{font-size:11px}.auth-card form{margin-top:24px}.auth-card label,.profile-form label{display:block;font-size:10px;color:#777;margin:16px 0}.auth-card input,.profile-form input,.profile-form textarea{margin-top:7px}.auth-card .btn{width:100%;margin-top:8px}.password-note,.copied-note{display:block;margin-top:-9px;color:#777;font-size:10px}.password-field{position:relative}.password-field input{padding-right:78px}.confirm-password-field input{padding-right:42px}.confirm-password-field .password-action{right:8px}.password-action{position:absolute;right:42px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;background:transparent;color:#777;display:grid;place-items:center}.password-action.copy-action{right:8px}.password-action:disabled{opacity:.35}.switch{text-align:center;margin:20px 0 0!important}.switch button{border:0;background:none;text-decoration:underline;font-size:11px;color:inherit}.message{font-size:11px;color:#5e6650}.error{color:#a34835}.profile-form{margin:24px 0}.profile-form h2{font-size:22px;font-weight:500;margin:0}.profile-address{resize:vertical}.profile-form input[readonly]{background:#eeeee8;color:#777}.profile-save{width:100%;margin-top:8px}.account-links{margin:28px 0}.account-links a{display:flex;justify-content:space-between;padding:15px 0;border-bottom:1px solid #deddd6;font-size:12px}.account-actions{display:flex;gap:10px}.account-actions .btn{flex:1;font-size:10px}.welcome .btn{font-size:10px}
</style>
