import { Repository } from 'typeorm';
import { Address } from '../entities/address.entity';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Payment, PaymentMethod } from '../entities/payment.entity';
import { ShippingMethod } from '../entities/shipping-method.entity';
import { User } from '../entities/user.entity';
export declare class OrdersController {
    private addressRepo;
    private shippingRepo;
    private cartRepo;
    private cartItemRepo;
    private orderRepo;
    private orderItemRepo;
    private paymentRepo;
    constructor(addressRepo: Repository<Address>, shippingRepo: Repository<ShippingMethod>, cartRepo: Repository<Cart>, cartItemRepo: Repository<CartItem>, orderRepo: Repository<Order>, orderItemRepo: Repository<OrderItem>, paymentRepo: Repository<Payment>);
    listAddresses(req: {
        user: User;
    }): Promise<{
        id: number;
        title: string;
        label: import("../entities/address.entity").AddressLabel;
        street: string;
        city: string;
        state: string;
        zip_code: string;
        phone: string;
        is_default: boolean;
    }[]>;
    createAddress(req: {
        user: User;
    }, body: Partial<Address>): Promise<{
        id: number;
        title: string;
        label: import("../entities/address.entity").AddressLabel;
        street: string;
        city: string;
        state: string;
        zip_code: string;
        phone: string;
        is_default: boolean;
    }>;
    getAddress(req: {
        user: User;
    }, id: number): Promise<{
        id: number;
        title: string;
        label: import("../entities/address.entity").AddressLabel;
        street: string;
        city: string;
        state: string;
        zip_code: string;
        phone: string;
        is_default: boolean;
    }>;
    updateAddress(req: {
        user: User;
    }, id: number, body: Partial<Address>): Promise<{
        id: number;
        title: string;
        label: import("../entities/address.entity").AddressLabel;
        street: string;
        city: string;
        state: string;
        zip_code: string;
        phone: string;
        is_default: boolean;
    }>;
    deleteAddress(req: {
        user: User;
    }, id: number): Promise<{
        deleted: boolean;
    }>;
    shippingMethods(): Promise<{
        id: number;
        name: string;
        type: import("../entities/shipping-method.entity").ShippingType;
        description: string;
        price: string;
        estimated_days: number;
    }[]>;
    checkout(req: {
        user: User;
    }, body: {
        address_id: number;
        shipping_method_id: number;
        scheduled_date?: string;
    }): Promise<Order | null>;
    orders(req: {
        user: User;
    }): Promise<Order[]>;
    pay(req: {
        user: User;
    }, body: {
        order_id: number;
        method?: PaymentMethod;
        cardholder_name?: string;
        card_number?: string;
    }): Promise<Payment>;
    private findOrder;
}
