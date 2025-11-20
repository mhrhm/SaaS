export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  SALES_MANAGER = 'SALES_MANAGER',
  PRODUCTION_SUPERVISOR = 'PRODUCTION_SUPERVISOR',
  CASHIER_MANAGER = 'CASHIER_MANAGER',
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
}

export enum OrderType {
  CAKE = 'CAKE',
  PASTRY = 'PASTRY',
  MIXED = 'MIXED',
}

export enum OrderStatus {
  PENDING = 'PENDING',         // Created by Customer
  PROCESSING = 'PROCESSING',   // Viewed by Sales, Price/Delivery adjusted
  IN_PRODUCTION = 'IN_PRODUCTION', // Sent to Factory
  READY = 'READY',             // Production finished
  COMPLETED = 'COMPLETED',     // Cashier closed/Paid
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  type: OrderType;
  guestCount?: number;
  weight: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
  sampleImageUrl?: string;
  deliveryDate: string; // Shamsi date string
  deliveryTime: string;
  createdAt: string;
  createdTime: string;
  isDelivery: boolean;
  deliveryAddress?: string;
  deliveryFee?: number;
  status: OrderStatus;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  storeId?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export const PER_KG_PRICE = {
  [OrderType.CAKE]: 250000,
  [OrderType.PASTRY]: 180000,
  [OrderType.MIXED]: 220000,
};