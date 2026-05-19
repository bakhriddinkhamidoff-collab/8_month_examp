import { Address } from './address.entity';
import { ShippingMethod } from './shipping-method.entity';
import { User } from './user.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';
export declare enum OrderStatus {
    PENDING = "pending",
    PAID = "paid",
    SHIPPED = "shipped",
    DELIVERED = "delivered",
    CANCELLED = "cancelled"
}
export declare class Order {
    id: number;
    user: User;
    address: Address;
    shippingMethod: ShippingMethod;
    status: OrderStatus;
    subtotal: number;
    tax: number;
    shippingCost: number;
    total: number;
    scheduledDate: string;
    items: OrderItem[];
    payment: Payment;
    createdAt: Date;
}
