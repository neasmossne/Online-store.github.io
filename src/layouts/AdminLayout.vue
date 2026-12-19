<script setup>
import { ArrowLeftRight } from 'lucide-vue-next'
import AdminSidebar from '../components/admin/AdminSidebar.vue'
</script>
<template><div class="admin-layout"><AdminSidebar /><main class="admin-main"><header class="admin-top"><span class="eyebrow">Online-Store / Admin</span><RouterLink to="/" class="switch-store"><ArrowLeftRight :size="15" /> Switch to storefront</RouterLink></header><RouterView /></main></div></template>
<style scoped>
.admin-layout{display:flex;min-height:100vh;background:#e2cfb7}.admin-main{flex:1;min-width:0;padding:0 36px 50px}.admin-top{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #cdb79f;margin-bottom:32px}.admin-top .switch-store{display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border:1px solid #6f4e37;background:#6f4e37;color:#fff;font-size:10px;text-decoration:none}.admin-top .switch-store:hover{background:#563a29;border-color:#563a29}
@media(max-width:780px){.admin-main{padding:0 18px 35px}.admin-top{margin-bottom:24px}}
</style>
