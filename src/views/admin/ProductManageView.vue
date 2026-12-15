<script setup>
import { computed, onMounted, ref } from 'vue'
import { Moon, Plus, Search, Sun, Trash2 } from 'lucide-vue-next'
import Modal from '../../components/common/Modal.vue'
import { createProduct, deleteProduct, fetchStoreProducts, updateProduct } from '../../services/productService'
const products = ref([])
const search = ref('')
const modalOpen = ref(false)
const editing = ref('')
const form = ref(blank())
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const actionError = ref('')
const themeStorageKey = 'online-store-admin-theme'
const isDark = ref(localStorage.getItem(themeStorageKey) === 'dark')
const filtered = computed(() => products.value.filter((product) => product.name.toLowerCase().includes(search.value.toLowerCase())))
function blank() { return { name: '', category: 'Clothing', price: 0, color: '', stock: 0, image: 'photo-1598554747436-c9293d6a588f', sizes: ['S', 'M', 'L'], description: '' } }
function toggleTheme() {
  isDark.value = !isDark.value
  localStorage.setItem(themeStorageKey, isDark.value ? 'dark' : 'light')
}
onMounted(async () => {
  try {
    products.value = await fetchStoreProducts()
  } catch (issue) {
    loadError.value = issue.message
  } finally {
    loading.value = false
  }
})
function open(product) {
  actionError.value = ''
  editing.value = product?.id || ''
  form.value = product ? { ...product, sizes: [...product.sizes] } : blank()
  modalOpen.value = true
}
async function save() {
  actionError.value = ''
  saving.value = true
  try {
    const saved = editing.value
      ? await updateProduct(editing.value, form.value)
      : await createProduct(form.value)
    products.value = editing.value
      ? products.value.map((item) => item.id === saved.id ? saved : item)
      : [...products.value, saved]
    modalOpen.value = false
  } catch (issue) {
    actionError.value = issue.message
  } finally {
    saving.value = false
  }
}
async function remove(product) {
  if (!window.confirm(`Remove "${product.name}" from the catalog?`)) return

  actionError.value = ''
  saving.value = true
  try {
    await deleteProduct(product.id)
    products.value = products.value.filter((item) => item.id !== product.id)
  } catch (issue) {
    actionError.value = issue.message
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div class="manage" :class="{ 'theme-dark': isDark }"><div class="page-title"><div><span class="eyebrow">Your collection</span><h1 class="serif">Products</h1></div><div class="title-actions"><button class="theme-toggle" type="button" :aria-pressed="isDark" :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'" @click="toggleTheme"><Sun v-if="isDark" :size="15" /><Moon v-else :size="15" />{{ isDark ? 'Light mode' : 'Dark mode' }}</button><button class="btn" :disabled="loading || Boolean(loadError)" @click="open()"><Plus :size="15" /> Add product</button></div></div><div class="toolbar"><label><Search :size="15" /><input v-model="search" placeholder="Search products"></label><span>{{ filtered.length }} products</span></div><p v-if="loadError" class="service-error">{{ loadError }}</p><p v-else-if="actionError" class="service-error">{{ actionError }}</p><p v-if="loading" class="service-message">Loading products...</p><div v-else-if="!loadError" class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr v-for="product in filtered" :key="product.id"><td><button class="product-name" @click="open(product)">{{ product.name }}</button></td><td>{{ product.category }}</td><td>${{ Number(product.price).toFixed(2) }}</td><td>{{ product.stock }}</td><td><span class="pill" :class="{ low: product.stock < 5 }">{{ product.stock ? 'Active' : 'Out of stock' }}</span></td><td><button class="action" :disabled="saving" @click="open(product)">Edit</button><button class="action delete" :disabled="saving" @click="remove(product)"><Trash2 :size="13" /></button></td></tr></tbody></table></div>
    <Modal v-model="modalOpen" :title="editing ? 'Edit product' : 'Add a product'" :theme="isDark ? 'dark' : 'light'"><form class="product-form" :class="{ 'theme-dark': isDark }" @submit.prevent="save"><label>Product name<input v-model.trim="form.name" class="field" required></label><div class="two"><label>Category<select v-model="form.category" class="field"><option>Clothing</option><option>Accessories</option><option>Home</option></select></label><label>Color<input v-model.trim="form.color" class="field" required></label></div><div class="two"><label>Price (USD)<input v-model.number="form.price" class="field" type="number" min="0" step=".01" required></label><label>Stock<input v-model.number="form.stock" class="field" type="number" min="0" required></label></div><label>Image ID<input v-model.trim="form.image" class="field" required></label><label>Description<textarea v-model.trim="form.description" class="field" rows="3"></textarea></label><p v-if="actionError" class="service-error">{{ actionError }}</p><button class="btn" :disabled="saving">{{ saving ? 'Saving...' : 'Save product' }}</button></form></Modal>
  </div>
</template>
<style scoped>
.manage{--surface:#fff;--text:#25251f;--muted:#777;--border:#e8e7e1;color:var(--text)}
.manage.theme-dark{--surface:#252621;--text:#f2f1e9;--muted:#b8baae;--border:#44463d;background:#1e1f1b;padding:24px;min-height:calc(100vh - 150px);border-radius:2px}
.service-error{color:#a34835;font-size:11px;margin:12px 0}.service-message{font-size:11px;color:var(--muted);margin:16px 0}
.page-title{display:flex;justify-content:space-between;align-items:end;margin-bottom:23px}.page-title h1{font-size:36px;font-weight:500;margin:7px 0}.title-actions{display:flex;align-items:center;gap:10px}.page-title .btn{font-size:9px}.theme-toggle{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 18px;border:1px solid #25251f;background:#25251f;color:#fff;font-size:12px;font-weight:600;white-space:nowrap}.manage.theme-dark .theme-toggle{background:#f2f1e9;color:#25251f;border-color:#f2f1e9}.toolbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}.toolbar label{display:flex;align-items:center;gap:9px;background:var(--surface);border:1px solid var(--border);padding:10px;width:min(330px,70%)}.toolbar input{border:0;outline:0;font-size:11px;width:100%;background:transparent;color:var(--text)}.toolbar>span{font-size:10px;color:var(--muted)}.product-name{background:none;border:0;padding:0;text-align:left;font-size:12px;color:var(--text)}.action{border:0;background:none;text-decoration:underline;font-size:10px;margin-right:10px;color:var(--text)}.delete{color:#a34835;display:inline-flex}.pill.low{background:#f5eae5;color:#a34835}.manage.theme-dark .pill{background:#3a3b33;color:#f2f1e9}.manage.theme-dark .pill.low{background:#56352d;color:#ffc1b0}.product-form label{display:block;font-size:10px;color:#777;margin:13px 0}.product-form .field{margin-top:6px;font-size:11px}.product-form.theme-dark label{color:#b8baae}.product-form.theme-dark .field{background:#1e1f1b;color:#f2f1e9;border-color:#44463d}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.product-form .btn{width:100%;margin-top:10px}
.manage.theme-dark .table-wrap{background:var(--surface);border-color:var(--border)}.manage.theme-dark th,.manage.theme-dark td{border-color:var(--border)}.manage.theme-dark th{color:var(--muted)}
.manage.theme-dark .eyebrow{color:var(--muted)}
.manage.theme-dark .service-error{color:#f0a08d}
.manage.theme-dark .toolbar label{color:var(--muted)}
@media(max-width:600px){.manage.theme-dark{padding:16px}.page-title{align-items:flex-start;gap:12px}.title-actions{flex-direction:column;align-items:stretch}.theme-toggle{font-size:11px;padding:11px 14px}}
</style>
