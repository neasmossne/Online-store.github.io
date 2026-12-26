<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Boxes, ChartNoAxesCombined, CirclePercent, ClipboardList, LayoutDashboard, LogOut, MapPinned, Users } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/auth'
const auth = useAuthStore()
const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/products', label: 'Products', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/promotions', label: 'Promotions', icon: CirclePercent },
  { to: '/admin/delivery', label: 'Delivery', icon: MapPinned },
  { to: '/admin/reports', label: 'Reports', icon: ChartNoAxesCombined },
]
const router = useRouter()
const error = ref('')
async function signOut() {
  error.value = ''
  try {
    await auth.signOut()
    await router.push('/admin/login')
  } catch (issue) {
    error.value = issue.message
  }
}
</script>
<template>
  <aside class="sidebar"><RouterLink to="/" class="brand">Online-Store<span>.</span><small>STUDIO ADMIN</small></RouterLink><nav><RouterLink v-for="link in links" :key="link.to" :to="link.to" :exact="link.exact"><component :is="link.icon" :size="17" />{{ link.label }}</RouterLink></nav><p v-if="error" class="logout-error">{{ error }}</p><button class="logout" @click="signOut"><LogOut :size="17" /> Sign out</button></aside>
</template>
<style scoped>
.sidebar{width:238px;min-height:100vh;background:#25251f;color:#f8f7f2;padding:27px 15px;display:flex;flex-direction:column;flex-shrink:0}.brand{font:700 32px "Playfair Display",serif;padding:0 14px 35px;color:#fff}.brand span{color:#c1775c}.brand small{display:block;font:700 11px "DM Sans",sans-serif;letter-spacing:.16em;color:#d0d1c7;margin-top:7px}
nav{display:flex;flex-direction:column;gap:5px}nav a,.logout{display:flex;align-items:center;gap:12px;padding:12px 14px;color:#e0e1d8;font-size:14px;font-weight:700;border:0;background:transparent;text-align:left}nav a.router-link-exact-active,nav a.router-link-active{background:#3a3b33;color:#fff}.logout{margin-top:auto;cursor:pointer}
.logout-error{font-size:10px;color:#ffb5a8;padding:8px 14px}
@media(max-width:780px){.sidebar{width:68px;padding:20px 8px}.brand{font-size:0;padding:0 9px 26px}.brand small{font-size:7px}.brand:first-letter{font-size:23px}nav a,.logout{font-size:0;justify-content:center;padding:13px 0}.logout{font-size:0}.logout :deep(svg){flex:none}}
</style>
