import { getOrders } from './orderService'

export function getDashboardStats(productsCount) {
  const orders = getOrders()
  return {
    revenue: orders.reduce((sum, order) => sum + Number(order.total || 0), 0),
    orders: orders.length,
    products: productsCount,
    customers: new Set(orders.map((order) => order.customer?.email).filter(Boolean)).size,
  }
}
