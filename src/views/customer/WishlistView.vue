<script setup>
import { computed } from 'vue'
import ProductCard from '../../components/product/ProductCard.vue'
import { useStoreProducts } from '../../composables/useStoreProducts'
import { useWishlistStore } from '../../stores/wishlist'
import { t } from '../../i18n'
const wishlist = useWishlistStore()
const { products: catalog, loading, error } = useStoreProducts()
const products = computed(() => catalog.value.filter((product) => wishlist.ids.includes(product.id)))
</script>
<template><div class="container wishlist-page"><header class="page-heading"><span class="eyebrow">{{ t('wishlist.eyebrow') }}</span><h1 class="serif">{{ t('wishlist.title') }}</h1></header><p v-if="loading" class="catalog-message">{{ t('wishlist.loading') }}</p><p v-else-if="error" class="catalog-message">{{ t(error) }}</p><div v-else-if="products.length" class="product-grid"><ProductCard v-for="product in products" :key="product.id" :product="product" /></div><div v-else class="empty-state"><h2>{{ t('wishlist.emptyTitle') }}</h2><p class="muted">{{ t('wishlist.emptyText') }}</p><RouterLink to="/shop" class="btn">{{ t('wishlist.explore') }}</RouterLink></div></div></template>
<style scoped>.wishlist-page{padding-bottom:80px}.page-heading h1{font-size:40px;font-weight:500;margin:8px 0}.product-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}@media(max-width:700px){.product-grid{grid-template-columns:repeat(2,1fr);gap:26px 12px}}</style>
