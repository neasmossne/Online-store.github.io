<script setup>
import { computed } from 'vue'
import { PackageSearch } from 'lucide-vue-next'
import { getOrders } from '../../services/orderService'
import { useAuthStore } from '../../stores/auth'
import { formatDate, t } from '../../i18n'
const auth = useAuthStore()
const orders = computed(() => {
  const all = getOrders()
  return auth.user?.email ? all.filter((order) => order.customer?.email === auth.user.email) : all
})
</script>
<template>
  <div class="container orders-page"><header class="page-heading"><span class="eyebrow">{{ t('orders.account') }}</span><h1 class="serif">{{ t('orders.history') }}</h1></header><div v-if="orders.length" class="table-wrap"><table><thead><tr><th>{{ t('orders.order') }}</th><th>{{ t('orders.date') }}</th><th>{{ t('orders.items') }}</th><th>{{ t('orders.total') }}</th><th>{{ t('orders.status') }}</th><th></th></tr></thead><tbody><tr v-for="order in orders" :key="order.id"><td>{{ order.id }}</td><td>{{ formatDate(order.date) }}</td><td>{{ order.items.length }} {{ t('orders.items') }}</td><td>${{ order.total.toFixed(2) }}</td><td><span class="pill">{{ t(`status.${order.status}`) }}</span></td><td><RouterLink :to="`/track/${order.id}`" class="track">{{ t('orders.track') }} →</RouterLink></td></tr></tbody></table></div><div v-else class="empty-state"><PackageSearch :size="30" /><h2>{{ t('orders.emptyTitle') }}</h2><p class="muted">{{ t('orders.emptyText') }}</p><RouterLink to="/shop" class="btn">{{ t('orders.findFirst') }}</RouterLink></div></div>
</template>
<style scoped>
.orders-page{padding-bottom:80px}.page-heading h1{font-size:40px;font-weight:500;margin:8px 0}.track{font-size:11px;text-decoration:underline}
</style>
