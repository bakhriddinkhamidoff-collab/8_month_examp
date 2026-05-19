import { Category } from './category.entity';
export declare class Product {
    id: number;
    name: string;
    slug: string;
    description: string;
    price: number;
    oldPrice: number;
    brand: string;
    imageUrl: string;
    stock: number;
    rating: number;
    isActive: boolean;
    category: Category;
    createdAt: Date;
}
