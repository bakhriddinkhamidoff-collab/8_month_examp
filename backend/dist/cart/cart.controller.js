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
exports.CartController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const guards_1 = require("../auth/guards");
const cart_entity_1 = require("../entities/cart.entity");
const cart_item_entity_1 = require("../entities/cart-item.entity");
const product_entity_1 = require("../entities/product.entity");
let CartController = class CartController {
    constructor(cartRepo, itemRepo, productRepo) {
        this.cartRepo = cartRepo;
        this.itemRepo = itemRepo;
        this.productRepo = productRepo;
    }
    async getCart(user) {
        let cart = await this.cartRepo.findOne({
            where: { user: { id: user.id } },
            relations: ['items', 'items.product', 'items.product.category'],
        });
        if (!cart) {
            cart = await this.cartRepo.save(this.cartRepo.create({ user }));
            cart.items = [];
        }
        return cart;
    }
    format(cart) {
        const items = (cart.items || []).map((i) => ({
            id: i.id,
            quantity: i.quantity,
            line_total: Number(i.product.price) * i.quantity,
            product: {
                id: i.product.id,
                name: i.product.name,
                slug: i.product.slug,
                price: i.product.price,
                old_price: i.product.oldPrice,
                brand: i.product.brand,
                image_url: i.product.imageUrl,
                rating: i.product.rating,
            },
        }));
        const subtotal = items.reduce((s, i) => s + i.line_total, 0);
        const tax = 50;
        const shipping_estimate = 29;
        return {
            id: cart.id,
            items,
            subtotal,
            tax,
            shipping_estimate,
            total: subtotal + tax + shipping_estimate,
            updated_at: cart.updatedAt,
        };
    }
    async get(req) {
        return this.format(await this.getCart(req.user));
    }
    async add(req, body) {
        const cart = await this.getCart(req.user);
        const product = await this.productRepo.findOne({
            where: { id: body.product_id, isActive: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        let item = await this.itemRepo.findOne({
            where: { cart: { id: cart.id }, product: { id: product.id } },
            relations: ['product'],
        });
        const qty = body.quantity ?? 1;
        if (item) {
            item.quantity += qty;
        }
        else {
            item = this.itemRepo.create({ cart, product, quantity: qty });
        }
        await this.itemRepo.save(item);
        return this.format(await this.getCart(req.user));
    }
    async update(req, id, body) {
        const cart = await this.getCart(req.user);
        const item = await this.itemRepo.findOne({
            where: { id, cart: { id: cart.id } },
        });
        if (!item)
            throw new common_1.NotFoundException('Cart item not found');
        if (body.quantity < 1) {
            await this.itemRepo.delete(item.id);
        }
        else {
            item.quantity = body.quantity;
            await this.itemRepo.save(item);
        }
        return this.format(await this.getCart(req.user));
    }
    async remove(req, id) {
        const cart = await this.getCart(req.user);
        await this.itemRepo.delete({ id, cart: { id: cart.id } });
        return this.format(await this.getCart(req.user));
    }
};
exports.CartController = CartController;
__decorate([
    (0, common_1.Get)('cart'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current user cart' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "get", null);
__decorate([
    (0, common_1.Post)('cart/add'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a product to cart (increments qty if already present)' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['product_id'],
            properties: {
                product_id: { type: 'number', example: 1 },
                quantity: { type: 'number', example: 1 },
            },
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "add", null);
__decorate([
    (0, common_1.Patch)('cart/items/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update cart item quantity (set to 0 to remove)' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['quantity'],
            properties: { quantity: { type: 'number', example: 3 } },
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('cart/items/:id/delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove a specific item from cart' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "remove", null);
exports.CartController = CartController = __decorate([
    (0, swagger_1.ApiTags)('cart'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard),
    (0, common_1.Controller)(),
    __param(0, (0, typeorm_1.InjectRepository)(cart_entity_1.Cart)),
    __param(1, (0, typeorm_1.InjectRepository)(cart_item_entity_1.CartItem)),
    __param(2, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], CartController);
//# sourceMappingURL=cart.controller.js.map