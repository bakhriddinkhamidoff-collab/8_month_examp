import { Address } from './address.entity';
import { Cart } from './cart.entity';
import { Order } from './order.entity';
export declare enum UserRole {
    CLIENT = "client",
    ADMIN = "admin"
}
export declare class User {
    id: number;
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    totpSecret: string;
    is2faEnabled: boolean;
    createdAt: Date;
    cart: Cart;
    addresses: Address[];
    orders: Order[];
}
