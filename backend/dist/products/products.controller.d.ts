import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { Product } from '../entities/product.entity';
export declare class ProductsController {
    private products;
    private categories;
    constructor(products: Repository<Product>, categories: Repository<Category>);
    list(search?: string, brand?: string, category?: string, sort?: string, minPrice?: string, maxPrice?: string, page?: string, limit?: string): Promise<{
        results: {
            id: number;
            name: string;
            slug: string;
            description: string;
            price: number;
            old_price: number;
            brand: string;
            image_url: string;
            rating: number;
            stock: number;
            isActive: boolean;
            category_name: string;
            category_id: number;
        }[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    brands(): Promise<any[]>;
    listCategories(): Promise<Category[]>;
    one(slug: string): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string;
        price: number;
        old_price: number;
        brand: string;
        image_url: string;
        stock: number;
        rating: number;
        category: {
            id: number;
            name: string;
            slug: string;
        } | null;
    }>;
    adminList(): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string;
        price: number;
        old_price: number;
        brand: string;
        image_url: string;
        rating: number;
        stock: number;
        isActive: boolean;
        category_name: string;
        category_id: number;
    }[]>;
    create(body: {
        name: string;
        slug: string;
        price: number;
        brand?: string;
        image_url?: string;
        description?: string;
        category_id?: number;
        old_price?: number;
        stock?: number;
    }): Promise<Product>;
    remove(id: number): Promise<{
        deleted: boolean;
    }>;
    private toListDto;
}
