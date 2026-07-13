import { db } from "@/lib/db";
import { orders, orderItems, products, profiles } from "@/lib/schema";
import { eq, lte, desc } from "drizzle-orm";

export async function getDashboardData() {
  const [allOrders, allProducts, lowStock, recentOrders, customers, allOrderItems] =
    await Promise.all([
      db.query.orders.findMany({
        columns: {
          id: true,
          totalPkr: true,
          subtotalPkr: true,
          shippingPkr: true,
          discountPkr: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },
        orderBy: [desc(orders.createdAt)],
      }),
      db.query.products.findMany({
        columns: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          lowStockThreshold: true,
          pricePkr: true,
          discountPricePkr: true,
          isActive: true,
        },
      }),
      db.query.products.findMany({
        where: lte(products.stock, 5), // Assuming 5 is a reasonable hardcoded threshold as in original
        columns: { id: true, name: true, sku: true, stock: true, lowStockThreshold: true },
        orderBy: [products.stock],
      }),
      db.query.orders.findMany({
        columns: {
          id: true,
          orderNumber: true,
          email: true,
          totalPkr: true,
          status: true,
          createdAt: true,
        },
        orderBy: [desc(orders.createdAt)],
        limit: 8,
      }),
      db.query.profiles.findMany({
        columns: { id: true },
      }),
      db.query.orderItems.findMany({
        columns: {
          productId: true,
          productName: true,
          quantity: true,
          subtotalPkr: true,
        },
      }),
    ]);

  return {
    orders: allOrders,
    products: allProducts,
    lowStock,
    recentOrders,
    customersCount: customers.length,
    orderItems: allOrderItems,
  };
}
