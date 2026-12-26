<script setup>
import { onMounted, ref } from 'vue'
import AppNavbar from '../components/common/AppNavbar.vue'
import AppFooter from '../components/common/AppFooter.vue'
import { locale } from '../i18n'
import { useAuthStore } from '../stores/auth'
const auth = useAuthStore()
const isDark = ref(localStorage.getItem('online-store-theme') === 'dark')
onMounted(() => auth.ensureAdminSession())
function toggleTheme() {
  isDark.value = !isDark.value
  localStorage.setItem('online-store-theme', isDark.value ? 'dark' : 'light')
}
</script>
<template><div class="customer-site" :class="{ 'theme-dark': isDark }" :lang="locale"><AppNavbar :is-dark="isDark" @toggle-theme="toggleTheme" /><main><RouterView /></main><AppFooter /></div></template>
