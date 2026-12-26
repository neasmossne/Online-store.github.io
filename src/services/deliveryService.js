export const DELIVERY_STORAGE_KEY = 'maison-delivery'
export const FREE_DELIVERY_ITEM_COUNT_KEY = 'online-store-free-delivery-item-count'
export const defaultFreeDeliveryItemCount = 3

export const defaultDeliveryAreas = [
  { area: 'Phnom Penh', standard: 2, express: 3 },
  { area: 'Outside Phnom Penh', standard: 2, express: 3 },
]

export function getDeliveryAreas() {
  if (typeof localStorage === 'undefined') return defaultDeliveryAreas

  try {
    const saved = JSON.parse(localStorage.getItem(DELIVERY_STORAGE_KEY) || 'null')
    return Array.isArray(saved) && saved.length ? saved : defaultDeliveryAreas
  } catch {
    return defaultDeliveryAreas
  }
}

export function getDeliveryFees(city = '') {
  const areas = getDeliveryAreas()
  const normalizedCity = String(city || '').trim().toLowerCase()
  if (normalizedCity.includes('outside')) {
    const outside = areas.find((area) => area.area.toLowerCase() === 'outside phnom penh')
    if (outside) return { standard: Number(outside.standard) || 0, express: Number(outside.express) || 0 }
  }

  const match = areas.find((area) =>
    area.area.toLowerCase() !== 'outside phnom penh'
    && normalizedCity.includes(area.area.toLowerCase())
  )

  if (match) return { standard: Number(match.standard) || 0, express: Number(match.express) || 0 }

  const outside = areas.find((area) => area.area.toLowerCase() === 'outside phnom penh')
  return outside
    ? { standard: Number(outside.standard) || 0, express: Number(outside.express) || 0 }
    : { standard: Number(areas[0].standard) || 0, express: Number(areas[0].express) || 0 }
}

export function getFreeDeliveryItemCount() {
  if (typeof localStorage === 'undefined') return defaultFreeDeliveryItemCount

  const saved = Number(localStorage.getItem(FREE_DELIVERY_ITEM_COUNT_KEY))
  return Number.isInteger(saved) && saved > 0 ? saved : defaultFreeDeliveryItemCount
}

export function isFreeStandardDelivery(itemCount) {
  return Number(itemCount) >= getFreeDeliveryItemCount()
}
