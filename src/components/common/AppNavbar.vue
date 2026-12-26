<script setup>
import { ref } from 'vue'
import { Heart, LayoutDashboard, Menu, Moon, Search, ShoppingBag, Sun, UserRound, X } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/auth'
import { useCartStore } from '../../stores/cart'
import { useWishlistStore } from '../../stores/wishlist'
import { locale, setLocale, t } from '../../i18n'
const props = defineProps({ isDark: Boolean })
const emit = defineEmits(['toggle-theme'])
const cart = useCartStore()
const wishlist = useWishlistStore()
const auth = useAuthStore()
const menuOpen = ref(false)
const fashionMark = `${import.meta.env.BASE_URL}store-bag.png`
</script>

<template>
  <header class="nav-shell">
    <div class="container nav-row">
      <button class="icon-button mobile-menu" :aria-label="t('nav.menu')" @click="menuOpen = !menuOpen"><Menu v-if="!menuOpen" :size="20" /><X v-else :size="20" /></button>
      <RouterLink to="/" class="wordmark"><img :src="fashionMark" alt="" class="brand-mark"><span class="brand-name">Online-Store</span><span>.</span></RouterLink>
      <nav class="desktop-links">
        <RouterLink to="/shop">{{ t('nav.shopAll') }}</RouterLink>
        <RouterLink to="/shop?category=Clothing">{{ t('nav.clothing') }}</RouterLink>
        <RouterLink to="/shop?category=Accessories">{{ t('nav.accessories') }}</RouterLink>
      </nav>
      <div class="nav-actions">
        <label class="language-switch desktop-language"><span class="sr-only">{{ t('nav.language') }}</span><select :value="locale" @change="setLocale($event.target.value)"><option value="en">English</option><option value="km">ខ្មែរ</option></select></label>
        <RouterLink v-if="auth.isAdmin" to="/admin/products" class="admin-switch desktop-admin-switch"><LayoutDashboard :size="15" />{{ t('nav.adminDashboard') }}</RouterLink>
        <button class="icon-button theme-button" type="button" :aria-label="props.isDark ? t('nav.lightMode') : t('nav.darkMode')" :title="props.isDark ? t('nav.lightMode') : t('nav.darkMode')" :aria-pressed="props.isDark" @click="emit('toggle-theme')"><Sun v-if="props.isDark" :size="19" /><Moon v-else :size="19" /></button>
        <RouterLink to="/shop" class="icon-button search-link" :aria-label="t('nav.search')"><Search :size="19" /></RouterLink>
        <RouterLink to="/account" class="icon-button account-link" :aria-label="t('nav.account')"><UserRound :size="19" /></RouterLink>
        <RouterLink to="/wishlist" class="icon-button wishlist-link" :aria-label="t('nav.wishlist')"><Heart :size="19" /><span v-if="wishlist.count" class="nav-count">{{ wishlist.count }}</span></RouterLink>
        <RouterLink to="/cart" class="icon-button" :aria-label="t('nav.shoppingBag')"><ShoppingBag :size="19" /><span v-if="cart.count" class="nav-count">{{ cart.count }}</span></RouterLink>
      </div>
    </div>
    <nav v-if="menuOpen" class="mobile-links">
      <RouterLink @click="menuOpen = false" to="/shop">{{ t('nav.shopAll') }}</RouterLink><RouterLink @click="menuOpen = false" to="/shop?category=Clothing">{{ t('nav.clothing') }}</RouterLink>
      <RouterLink @click="menuOpen = false" to="/shop?category=Accessories">{{ t('nav.accessories') }}</RouterLink>
      <RouterLink v-if="auth.isAdmin" @click="menuOpen = false" to="/admin/products" class="admin-switch mobile-admin-switch"><LayoutDashboard :size="16" />{{ t('nav.adminDashboard') }}</RouterLink>
      <label class="language-switch mobile-language"><span>{{ t('nav.language') }}</span><select :value="locale" @change="setLocale($event.target.value)"><option value="en">English</option><option value="km">ខ្មែរ</option></select></label>
      <button class="theme-switch" type="button" :aria-pressed="props.isDark" @click="emit('toggle-theme')"><Sun v-if="props.isDark" :size="17" />{{ props.isDark ? t('nav.lightMode') : t('nav.darkMode') }}<Moon v-if="!props.isDark" :size="17" /></button>
    </nav>
  </header>
</template>

<style scoped>
.announcement{height:31px;background:#5e6650;color:#fff;text-align:center;padding:8px 12px;font-size:10px;letter-spacing:.07em}
.nav-shell{background:var(--store-surface,#fff);border-bottom:1px solid var(--store-border,#eeede8);position:relative;z-index:5}
.nav-row{height:78px;display:flex;align-items:center;justify-content:space-between}
.wordmark{display:flex;align-items:center;font:600 30px "Playfair Display",serif;letter-spacing:-1.5px;color:#25251f}.brand-mark{width:48px;height:48px;margin-right:9px;object-fit:contain}.brand-name{color:#a51d43}.wordmark>span:last-child{color:#a51d43}
.desktop-links{display:flex;gap:38px;margin-left:66px}.desktop-links a{font-size:15px;color:var(--store-muted,#53544e)}.mobile-links a{font-size:15px;color:var(--store-muted,#53544e)}
.desktop-links a:hover,.router-link-active{color:#5e6650}
.nav-actions{display:flex;align-items:center;gap:3px}.nav-actions .icon-button{position:relative}
.nav-count{position:absolute;top:3px;right:2px;display:grid;place-items:center;min-width:15px;height:15px;border-radius:20px;background:#c1775c;color:white;font-size:9px}
.admin-switch{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 12px;background:#6f4e37;border:1px solid #6f4e37;color:#fff!important;font-size:10px;white-space:nowrap}.admin-switch:hover{background:#563a29;border-color:#563a29}
.mobile-admin-switch{display:none}
.language-switch{display:flex;align-items:center;gap:8px;font-size:10px}.language-switch select{border:1px solid var(--store-border,#deded8);background:var(--store-surface,#fff);padding:7px;color:var(--store-text,#25251f);font:inherit}.mobile-language{display:none}
.theme-switch{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 0;margin-top:8px;border:0;border-top:1px solid var(--store-border,#eeede8);background:transparent;color:inherit;text-align:left;font-size:12px}
.mobile-menu,.mobile-links{display:none}
@media(max-width:750px){.nav-row{height:66px}.mobile-menu{display:grid;width:36px;height:36px}.wordmark{font-size:26px}.desktop-links{display:none}.desktop-language{display:none}.desktop-admin-switch{display:none}.nav-actions .search-link{display:none}.nav-actions .icon-button{width:34px;height:36px}.mobile-links{display:flex;flex-direction:column;gap:0;padding:0 22px 14px}.mobile-links a{padding:13px 0;border-top:1px solid var(--store-border,#eeede8)}.mobile-links .mobile-admin-switch{display:flex;padding:13px;margin:12px 0 0;border:1px solid #6f4e37}.mobile-language{display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid var(--store-border,#eeede8)}.account-link{display:none}}
</style>
