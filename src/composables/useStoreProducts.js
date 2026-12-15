import { onMounted, ref } from 'vue'
import { fetchStoreProducts } from '../services/productService'

export function useStoreProducts() {
  const products = ref([])
  const loading = ref(true)
  const error = ref('')

  onMounted(async () => {
    try {
      products.value = await fetchStoreProducts()
    } catch (cause) {
      console.error('Unable to load the Supabase product catalog:', cause)
      error.value = 'catalog.error'
    } finally {
      loading.value = false
    }
  })

  return { products, loading, error }
}
