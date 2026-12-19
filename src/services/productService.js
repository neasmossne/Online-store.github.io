import { supabase } from './supabase'

let storeProductsRequest

export function fetchStoreProducts() {
  if (!storeProductsRequest) {
    storeProductsRequest = loadStoreProducts()
  }

  return storeProductsRequest.catch((error) => {
    storeProductsRequest = null
    throw error
  })
}

async function loadStoreProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')

  if (error) {
    throw new Error(`Unable to load products from Supabase: ${error.message}`)
  }

  if (!Array.isArray(data)) {
    throw new Error('Supabase returned an invalid products response')
  }

  return data.map(normalizeProduct)
}

export async function createProduct(product) {
  const payload = toDatabaseProduct({
    ...product,
    id: product.id || crypto.randomUUID(),
  })
  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select('*')
    .single()

  if (error) {
    throw new Error(`Unable to create product in Supabase: ${error.message}`)
  }

  storeProductsRequest = null
  return normalizeProduct(data)
}

export async function updateProduct(id, product) {
  const { data, error } = await supabase
    .from('products')
    .update(toDatabaseProduct({ ...product, id: String(id) }))
    .eq('id', String(id))
    .select('*')
    .single()

  if (error) {
    throw new Error(`Unable to update product in Supabase: ${error.message}`)
  }

  storeProductsRequest = null
  return normalizeProduct(data)
}

export async function deleteProduct(id) {
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', String(id))
    .select('id')
    .single()

  if (error) {
    throw new Error(`Unable to delete product from Supabase: ${error.message}`)
  }

  storeProductsRequest = null
  return data.id
}

export async function uploadProductImage(file) {
  if (!file) throw new Error('Please choose a product image.')
  if (!file.type.startsWith('image/')) throw new Error('Only image files can be uploaded.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Product images must be smaller than 5 MB.')

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeExtension = /^[a-z0-9]+$/.test(extension) ? extension : 'jpg'
  const fileName = `${crypto.randomUUID()}.${safeExtension}`
  const { error } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

  if (error) {
    throw new Error(`Unable to upload product image: ${error.message}`)
  }

  const { data } = supabase.storage
    .from('product-images')
    .getPublicUrl(fileName)

  if (!data?.publicUrl) {
    throw new Error('Unable to create a public URL for the product image.')
  }

  return data.publicUrl
}

function toDatabaseProduct(product) {
  return {
    id: String(product.id),
    name: product.name.trim(),
    category: product.category,
    price: Number(product.price),
    compare_at: product.compareAt ?? product.compare_at ?? null,
    color: product.color || '',
    sizes: product.sizes,
    stock: Number(product.stock),
    badge: product.badge || '',
    image: product.image,
    description: product.description || '',
  }
}

function normalizeProduct(product) {
  const price = Number(product.price)
  const stock = Number(product.stock)

  if (
    product.id == null ||
    typeof product.name !== 'string' ||
    !product.name.trim() ||
    typeof product.category !== 'string' ||
    !product.category.trim() ||
    product.price == null ||
    !Number.isFinite(price) ||
    product.stock == null ||
    !Number.isFinite(stock) ||
    !Array.isArray(product.sizes) ||
    typeof product.image !== 'string' ||
    !product.image.trim()
  ) {
    throw new Error(`Product "${product.name || product.id || 'unknown'}" is missing required catalog fields`)
  }

  return {
    ...product,
    id: String(product.id),
    price,
    compareAt: product.compare_at ?? product.compareAt,
    stock,
    badge: product.badge || '',
  }
}
