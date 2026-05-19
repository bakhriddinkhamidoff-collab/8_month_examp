"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const guards_1 = require("../auth/guards");
const category_entity_1 = require("../entities/category.entity");
const product_entity_1 = require("../entities/product.entity");
let ProductsController = class ProductsController {
    constructor(products, categories) {
        this.products = products;
        this.categories = categories;
    }
    async list(search, brand, category, sort, minPrice, maxPrice, page, limit) {
        const qb = this.products
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.category', 'category')
            .where('p.isActive = :active', { active: true });
        if (brand) {
            const brands = brand.split(',').map((b) => b.trim());
            qb.andWhere('p.brand IN (:...brands)', { brands });
        }
        if (category)
            qb.andWhere('category.slug = :category', { category });
        if (search)
            qb.andWhere('(p.name LIKE :s OR p.brand LIKE :s)', { s: `%${search}%` });
        if (minPrice)
            qb.andWhere('p.price >= :minPrice', { minPrice: Number(minPrice) });
        if (maxPrice)
            qb.andWhere('p.price <= :maxPrice', { maxPrice: Number(maxPrice) });
        if (sort === 'price_asc')
            qb.orderBy('p.price', 'ASC');
        else if (sort === 'price_desc')
            qb.orderBy('p.price', 'DESC');
        else if (sort === 'rating')
            qb.orderBy('p.rating', 'DESC');
        else
            qb.orderBy('p.createdAt', 'DESC');
        const pageNum = Math.max(1, parseInt(page || '1', 10));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit || '12', 10)));
        const total = await qb.getCount();
        qb.skip((pageNum - 1) * limitNum).take(limitNum);
        const items = await qb.getMany();
        return {
            results: items.map((p) => this.toListDto(p)),
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum),
        };
    }
    async brands() {
        const result = await this.products
            .createQueryBuilder('p')
            .select('DISTINCT p.brand', 'brand')
            .where('p.isActive = :active', { active: true })
            .getRawMany();
        return result.map((r) => r.brand).filter(Boolean);
    }
    async listCategories() {
        return this.categories.find();
    }
    async one(slug) {
        const p = await this.products.findOne({
            where: { slug, isActive: true },
            relations: ['category'],
        });
        if (!p)
            throw new common_1.NotFoundException('Product not found');
        return {
            id: p.id,
            name: p.name,
            slug: p.slug,
            description: p.description,
            price: p.price,
            old_price: p.oldPrice,
            brand: p.brand,
            image_url: p.imageUrl ?? null,
            stock: p.stock,
            rating: p.rating,
            category: p.category
                ? { id: p.category.id, name: p.category.name, slug: p.category.slug }
                : null,
        };
    }
    adminList() {
        return this.products
            .find({ relations: ['category'] })
            .then((items) => items.map((p) => this.toListDto(p)));
    }
    async create(body) {
        let category = null;
        if (body.category_id) {
            category = await this.categories.findOne({ where: { id: body.category_id } });
        }
        const product = this.products.create({
            name: body.name,
            slug: body.slug,
            description: body.description,
            price: Number(body.price),
            oldPrice: body.old_price ? Number(body.old_price) : undefined,
            brand: body.brand ?? 'Apple',
            imageUrl: body.image_url,
            stock: body.stock ?? 100,
            category: category ?? undefined,
        });
        return this.products.save(product);
    }
    async remove(id) {
        await this.products.delete(id);
        return { deleted: true };
    }
    toListDto(p) {
        return {
            id: p.id,
            name: p.name,
            slug: p.slug,
            description: p.description,
            price: p.price,
            old_price: p.oldPrice,
            brand: p.brand,
            image_url: p.imageUrl ?? null,
            rating: p.rating,
            stock: p.stock,
            isActive: p.isActive,
            category_name: p.category?.name ?? null,
            category_id: p.category?.id ?? null,
        };
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, guards_1.Public)(),
    (0, common_1.Get)('products'),
    (0, swagger_1.ApiOperation)({ summary: 'List products with filtering, search, sorting & pagination' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, description: 'Search by name or brand' }),
    (0, swagger_1.ApiQuery)({ name: 'brand', required: false, description: 'Comma-separated brand names' }),
    (0, swagger_1.ApiQuery)({ name: 'category', required: false, description: 'Category slug' }),
    (0, swagger_1.ApiQuery)({ name: 'sort', required: false, enum: ['price_asc', 'price_desc', 'rating', 'newest'] }),
    (0, swagger_1.ApiQuery)({ name: 'min_price', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'max_price', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Default: 1' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Default: 12, max: 50' }),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('brand')),
    __param(2, (0, common_1.Query)('category')),
    __param(3, (0, common_1.Query)('sort')),
    __param(4, (0, common_1.Query)('min_price')),
    __param(5, (0, common_1.Query)('max_price')),
    __param(6, (0, common_1.Query)('page')),
    __param(7, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "list", null);
__decorate([
    (0, guards_1.Public)(),
    (0, common_1.Get)('brands'),
    (0, swagger_1.ApiOperation)({ summary: 'Get distinct list of active product brands' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "brands", null);
__decorate([
    (0, guards_1.Public)(),
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all product categories' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "listCategories", null);
__decorate([
    (0, guards_1.Public)(),
    (0, common_1.Get)('products/:slug'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single product by slug' }),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "one", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.AdminGuard),
    (0, common_1.Get)('admin/products'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] List all products including inactive' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "adminList", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.AdminGuard),
    (0, common_1.Post)('admin/products'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Create a new product' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['name', 'slug', 'price'],
            properties: {
                name: { type: 'string', example: 'iPhone 15 Pro' },
                slug: { type: 'string', example: 'iphone-15-pro' },
                price: { type: 'number', example: 999 },
                old_price: { type: 'number', example: 1099 },
                brand: { type: 'string', example: 'Apple' },
                image_url: { type: 'string' },
                description: { type: 'string' },
                category_id: { type: 'number' },
                stock: { type: 'number', example: 50 },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.AdminGuard),
    (0, common_1.Delete)('admin/products/:id'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Delete a product by ID' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "remove", null);
exports.ProductsController = ProductsController = __decorate([
    (0, swagger_1.ApiTags)('products'),
    (0, common_1.Controller)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(1, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], ProductsController);
//# sourceMappingURL=products.controller.js.map