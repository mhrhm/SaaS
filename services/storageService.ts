import { Order, OrderStatus, User, UserRole } from '../types';

const ORDERS_KEY = 'parastoo_orders';
const USERS_KEY = 'parastoo_users';

// Seed some initial data if empty
const seedData = () => {
  if (!localStorage.getItem(ORDERS_KEY)) {
    const initialOrders: Order[] = [
      {
        id: 'ORD-1001',
        customerId: 'user-1',
        customerName: 'علی رضایی',
        customerPhone: '09121111111',
        type: 'CAKE' as any,
        weight: 2,
        unitPrice: 250000,
        totalPrice: 500000,
        deliveryDate: '1403/04/10',
        deliveryTime: '18:00',
        createdAt: '1403/04/08',
        createdTime: '10:30',
        isDelivery: true,
        deliveryAddress: 'تهران، میدان انقلاب، خیابان کارگر',
        status: OrderStatus.PENDING,
      },
      {
        id: 'ORD-1002',
        customerId: 'user-2',
        customerName: 'سارا احمدی',
        customerPhone: '09122222222',
        type: 'PASTRY' as any,
        weight: 3,
        unitPrice: 180000,
        totalPrice: 540000,
        deliveryDate: '1403/04/11',
        deliveryTime: '10:00',
        createdAt: '1403/04/09',
        createdTime: '14:15',
        isDelivery: false,
        status: OrderStatus.IN_PRODUCTION,
      }
    ];
    localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
  }
};

seedData();

export const getOrders = (): Order[] => {
  const data = localStorage.getItem(ORDERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveOrder = (order: Order): void => {
  const orders = getOrders();
  const existingIndex = orders.findIndex(o => o.id === order.id);
  if (existingIndex >= 0) {
    orders[existingIndex] = order;
  } else {
    orders.push(order);
  }
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
};

export const updateOrderStatus = (orderId: string, status: OrderStatus): void => {
  const orders = getOrders();
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }
};

export const getUser = (phone: string): User | undefined => {
  // Mock user retrieval - in a real app this would verify DB
  // For demo, we treat specific numbers as staff
  if (phone === '09120000001') return { id: 'sales-1', name: 'مدیر فروش', phone, role: UserRole.SALES_MANAGER };
  if (phone === '09120000002') return { id: 'prod-1', name: 'سرپرست تولید', phone, role: UserRole.PRODUCTION_SUPERVISOR };
  if (phone === '09120000003') return { id: 'cash-1', name: 'مدیر صندوق', phone, role: UserRole.CASHIER_MANAGER };
  if (phone === '09120000004') return { id: 'admin-1', name: 'صاحب پلتفرم', phone, role: UserRole.PLATFORM_ADMIN };
  
  // Default Customer
  return { id: `cust-${Date.now()}`, name: 'کاربر مهمان', phone, role: UserRole.CUSTOMER };
};