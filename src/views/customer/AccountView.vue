<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { t } from '../../i18n'
const auth = useAuthStore()
const mode = ref('login')
const pendingVerification = ref(false)
const error = ref('')
const success = ref('')
const submitting = ref(false)
const form = reactive({ email: '', password: '', code: '' })
function localizeError(issue) {
  if (issue.message === 'Password must be at least 8 characters.') return 'account.passwordTooShort'
  if (issue.message === 'Verification code must contain exactly 6 digits.') return 'account.codeInvalid'
  return issue.message
}
function errorText(message) {
  return message.startsWith('error.') || message.startsWith('account.') ? t(message) : message
}
function toggleMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  pendingVerification.value = false
  form.code = ''
  error.value = ''
  success.value = ''
}
async function submit() {
  error.value = ''; success.value = ''
  submitting.value = true
  try {
    if (mode.value === 'login') {
      await auth.signIn(form.email, form.password)
      success.value = t('account.signedIn')
    } else if (!pendingVerification.value) {
      const needsVerification = await auth.signUp(form.email, form.password)
      if (needsVerification) {
        pendingVerification.value = true
        success.value = t('account.codeSent')
      } else {
        success.value = t('account.signedIn')
      }
    } else {
      await auth.verifySignUp(form.email, form.code)
      pendingVerification.value = false
      success.value = t('account.signedIn')
    }
  } catch (issue) { error.value = localizeError(issue) }
  finally { submitting.value = false }
}
async function resendCode() {
  error.value = ''; success.value = ''
  submitting.value = true
  try {
    await auth.resendSignUpCode(form.email)
    success.value = t('account.codeResent')
  } catch (issue) { error.value = localizeError(issue) }
  finally { submitting.value = false }
}
async function signOut() {
  error.value = ''
  try { await auth.signOut() }
  catch (issue) { error.value = localizeError(issue) }
}
</script>
<template>
  <div class="container account-page">
    <div v-if="auth.isLoggedIn" class="welcome">
      <span class="eyebrow">{{ t('account.eyebrow') }}</span><h1 class="serif">{{ t('account.hello', { name: auth.user.name }) }}</h1><p class="muted">{{ t('account.glad') }}</p>
      <div class="account-links"><RouterLink to="/my-orders">{{ t('account.orders') }} <span>→</span></RouterLink><RouterLink to="/wishlist">{{ t('account.saved') }} <span>→</span></RouterLink></div>
      <p v-if="error" class="message error">{{ errorText(error) }}</p><button class="btn btn-outline" @click="signOut">{{ t('account.signOut') }}</button>
    </div>
    <div v-else class="auth-card">
      <span class="eyebrow">{{ t('account.place') }}</span>
      <h1 class="serif">{{ mode === 'login' ? t('account.welcome') : pendingVerification ? t('account.verifyTitle') : t('account.makeHome') }}</h1>
      <p class="muted">{{ mode === 'login' ? t('account.signinIntro') : pendingVerification ? t('account.codeSent') : t('account.createIntro') }}</p>
      <form @submit.prevent="submit">
        <label>{{ t('account.email') }}<input v-model.trim="form.email" type="email" class="field" required autocomplete="email" :readonly="pendingVerification"></label>
        <label>{{ t('account.password') }}<input v-model="form.password" type="password" class="field" required :minlength="mode === 'register' ? 8 : 1" :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" :readonly="pendingVerification"></label>
        <small v-if="mode === 'register' && !pendingVerification" class="password-note">{{ t('account.passwordMinimum') }}</small>
        <label v-if="mode === 'register' && pendingVerification">{{ t('account.verificationCode') }}<input v-model.trim="form.code" class="field verification-code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required :placeholder="t('account.codePlaceholder')"></label>
        <p v-if="error" class="message error">{{ errorText(error) }}</p><p v-if="success" class="message">{{ success }}</p>
        <button class="btn" :disabled="submitting">{{ submitting ? t('account.pleaseWait') : pendingVerification ? t('account.verifyAccount') : mode === 'login' ? t('account.signIn') : t('account.sendCode') }}</button>
      </form>
      <div v-if="pendingVerification" class="verification-actions"><button type="button" @click="resendCode" :disabled="submitting">{{ t('account.resendCode') }}</button><button type="button" @click="toggleMode">{{ t('account.changeEmail') }}</button></div>
      <p v-else class="switch">{{ mode === 'login' ? t('account.newHere') : t('account.already') }} <button @click="toggleMode">{{ mode === 'login' ? t('account.create') : t('account.signIn') }}</button></p>
    </div>
  </div>
</template>
<style scoped>
.account-page{padding:68px 18px 90px;display:grid;place-items:center}.auth-card,.welcome{width:min(440px,100%);background:#f7f5f0;padding:38px}.auth-card h1,.welcome h1{font-size:37px;font-weight:500;margin:10px 0}.auth-card>p,.welcome>p{font-size:11px}.auth-card form{margin-top:24px}.auth-card label{display:block;font-size:10px;color:#777;margin:16px 0}.auth-card input{margin-top:7px}.auth-card .btn{width:100%;margin-top:8px}.password-note{display:block;margin-top:-9px;color:#777;font-size:10px}.verification-code{letter-spacing:.3em;font-variant-numeric:tabular-nums}.verification-actions{display:flex;justify-content:space-between;gap:12px;margin-top:16px}.verification-actions button,.switch button{border:0;background:none;text-decoration:underline;font-size:11px;color:inherit}.verification-actions button:disabled{opacity:.5}.switch{text-align:center;margin:20px 0 0!important}.message{font-size:11px;color:#5e6650}.error{color:#a34835}.account-links{margin:28px 0}.account-links a{display:flex;justify-content:space-between;padding:15px 0;border-bottom:1px solid #deddd6;font-size:12px}.welcome .btn{font-size:10px}
</style>
