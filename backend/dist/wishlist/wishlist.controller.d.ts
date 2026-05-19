import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { WishlistItem } from '../entities/wishlist-item.entity';
export declare class WishlistController {
    private wishlistRepo;
    private productRepo;
    constructor(wishlistRepo: Repository<WishlistItem>, productRepo: Repository<Product>);
    list(req: {
        user: User;
    }): Promise<{
        product_id: number;
        product: {
            id: number;
            name: string;
            slug: string;
            price: number;
            image_url: string;
            brand: string;
            rating: number;
        };
    }[]>;
    toggle(req: {
        user: User;
    }, productId: number): Promise<{
        added: boolean;
        product_id: number;
    }>;
    remove(req: {
        user: User;
    }, productId: number): Promise<{
        deleted: boolean;
        product_id: number;
    }>;
}
