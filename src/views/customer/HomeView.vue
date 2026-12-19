<script setup>
import { ArrowRight } from 'lucide-vue-next'
import ProductCard from '../../components/product/ProductCard.vue'
import { useStoreProducts } from '../../composables/useStoreProducts'
import { imageUrl } from '../../data/products'
import { computed } from 'vue'
import { t } from '../../i18n'
const { products, loading, error } = useStoreProducts()
const picks = computed(() => products.value.slice(0, 4))
</script>
<template>
  <section class="hero">
    <img class="hero-image" :src="imageUrl('photo-1483985988355-763728e1935b', 2000)" :alt="t('home.heroAlt')">
    <div class="hero-shade"></div>
    <div class="container hero-content"><h1 class="serif">{{ t('home.heroFirst') }}<br>{{ t('home.heroSecond') }} <i>{{ t('home.heroYou') }}</i></h1><RouterLink to="/shop" class="btn">{{ t('home.discover') }} <ArrowRight :size="16" /></RouterLink></div>
  </section>
  <section class="container category-row">
    <RouterLink to="/shop?category=Clothing" class="category-card clothing"><img :src="imageUrl('photo-1483985988355-763728e1935b', 900)" :alt="t('nav.clothing')"><span>01 / {{ t('nav.clothing') }}</span><strong class="serif">{{ t('home.goodThings') }}</strong><em>{{ t('home.exploreClothing') }} <ArrowRight :size="15" /></em></RouterLink>
    <RouterLink to="/shop?category=Accessories" class="category-card accessories"><img :src="imageUrl('photo-1490481651871-ab68de25d43d', 900)" :alt="t('nav.accessories')"><span>02 / {{ t('home.extrasLabel') }}</span><strong class="serif">{{ t('home.extrasTitle') }}</strong><em>{{ t('home.exploreAccessories') }} <ArrowRight :size="15" /></em></RouterLink>
    <RouterLink to="/shop?category=Home" class="category-card home"><img :src="imageUrl('photo-1616486338812-3dadae4b4ace', 900)" :alt="t('category.home')"><span>03 / {{ t('category.home') }}</span><strong class="serif">{{ t('home.slowerDays') }}</strong><em>{{ t('home.exploreHome') }} <ArrowRight :size="15" /></em></RouterLink>
  </section>
  <section class="container section-space edit-section"><div class="section-title"><div><span class="eyebrow">{{ t('home.start') }}</span><h2 class="serif">{{ t('home.favourites') }}</h2></div><RouterLink to="/shop">{{ t('home.shopAll') }} <ArrowRight :size="15" /></RouterLink></div><p v-if="loading" class="catalog-message">{{ t('catalog.loading') }}</p><p v-else-if="error" class="catalog-message">{{ t(error) }}</p><div v-else class="product-grid"><ProductCard v-for="product in picks" :key="product.id" :product="product" /></div></section>
</template>
<style scoped>
.hero{height:min(680px,72vw);min-height:500px;position:relative;background:#b9b2a1;color:#fff;overflow:hidden}.hero-image,.hero-shade{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hero-image{object-position:center 42%}.hero-shade{background:linear-gradient(90deg,#1d211bb8 0%,#1d211b55 47%,transparent 100%)}.hero-content{position:relative;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding-bottom:15px}.hero h1{font-size:clamp(54px,7vw,92px);line-height:1.04;font-weight:500;letter-spacing:-.04em;margin:20px 0}.hero h1 i{font-weight:500}.hero .btn{background:#f7f5f0;color:#25251f;border-color:#f7f5f0}.hero .btn:hover{background:#5e6650;color:white;border-color:#5e6650}
.category-row{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding-top:68px}.category-card{height:320px;position:relative;overflow:hidden;color:white;display:flex;flex-direction:column;justify-content:flex-end;padding:25px}.category-card:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#171711a8,transparent 75%)}.category-card img{position:absolute;width:100%;height:100%;inset:0;object-fit:cover;transition:transform .4s}.category-card:hover img{transform:scale(1.04)}.category-card>*{position:relative;z-index:1}.category-card span{font-size:9px;letter-spacing:.13em;margin-bottom:12px}.category-card strong{font-size:30px;font-weight:500;line-height:1.15;white-space:pre-line}.category-card em{font-size:10px;font-style:normal;text-transform:uppercase;letter-spacing:.08em;display:flex;align-items:center;gap:8px;margin-top:18px}
.section-title{display:flex;justify-content:space-between;align-items:end;margin-bottom:28px}.section-title h2{font-size:36px;font-weight:500;margin:8px 0 0}.section-title>a,.text-link{display:flex;align-items:center;gap:9px;font-size:11px;text-transform:uppercase;letter-spacing:.07em;border-bottom:1px solid #25251f;padding-bottom:7px}.product-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:17px}
.catalog-message{font-size:12px;color:#77786e}
@media(max-width:750px){.hero{height:590px;min-height:0}.hero-image{object-position:58% center}.hero-shade{background:linear-gradient(90deg,#1d211bbf,#1d211b53 85%)}.category-row{grid-template-columns:1fr 1fr;padding-top:35px;gap:10px}.category-card{height:260px;padding:17px}.category-card:last-child{grid-column:span 2;height:230px}.category-card strong{font-size:25px}.product-grid{grid-template-columns:repeat(2,1fr);gap:26px 12px}.section-title h2{font-size:28px}.section-title>a{font-size:9px;white-space:nowrap}}
</style>
