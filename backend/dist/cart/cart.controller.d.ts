import { Repository } from 'typeorm';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
export declare class CartController {
    private cartRepo;
    private itemRepo;
    private productRepo;
    constructor(cartRepo: Repository<Cart>, itemRepo: Repository<CartItem>, productRepo: Repository<Product>);
    private getCart;
    private format;
    get(req: {
        user: User;
    }): Promise<{
        id: number;
        items: {
            id: number;
            quantity: number;
            line_total: number;
            product: {
                id: number;
                name: string;
                slug: string;
                price: number;
                old_price: number;
                brand: string;
                image_url: string;
                rating: number;
            };
        }[];
        subtotal: number;
        tax: number;
        shipping_estimate: number;
        total: number;
        updated_at: Date;
    }>;
    add(req: {
        user: User;
    }, body: {
        product_id: number;
        quantity?: number;
    }): Promise<{
        id: number;
        items: {
            id: number;
            quantity: number;
            line_total: number;
            product: {
                id: number;
                name: string;
                slug: string;
                price: number;
                old_price: number;
                brand: string;
                image_url: string;
                rating: number;
            };
        }[];
        subtotal: number;
        tax: number;
        shipping_estimate: number;
        total: number;
        updated_at: Date;
    }>;
    update(req: {
        user: User;
    }, id: number, body: {
        quantity: number;
    }): Promise<{
        id: number;
        items: {
            id: number;
            quantity: number;
            line_total: number;
            product: {
                id: number;
                name: string;
                slug: string;
                price: number;
                old_price: number;
                brand: string;
                image_url: string;
                rating: number;
            };
        }[];
        subtotal: number;
        tax: number;
        shipping_estimate: number;
        total: number;
        updated_at: Date;
    }>;
    remove(req: {
        user: User;
    }, id: number): Promise<{
        id: number;
        items: {
            id: number;
            quantity: number;
            line_total: number;
            product: {
                id: number;
                name: string;
                slug: string;
                price: number;
                old_price: number;
                brand: string;
                image_url: string;
                rating: number;
            };
        }[];
        subtotal: number;
        tax: number;
        shipping_estimate: number;
        total: number;
        updated_at: Date;
    }>;
}
