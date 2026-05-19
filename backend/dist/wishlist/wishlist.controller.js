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
exports.WishlistController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const guards_1 = require("../auth/guards");
const product_entity_1 = require("../entities/product.entity");
const wishlist_item_entity_1 = require("../entities/wishlist-item.entity");
let WishlistController = class WishlistController {
    constructor(wishlistRepo, productRepo) {
        this.wishlistRepo = wishlistRepo;
        this.productRepo = productRepo;
    }
    async list(req) {
        const items = await this.wishlistRepo.find({
            where: { user: { id: req.user.id } },
            relations: ['product', 'product.category'],
        });
        return items.map((i) => ({
            product_id: i.product.id,
            product: {
                id: i.product.id,
                name: i.product.name,
                slug: i.product.slug,
                price: i.product.price,
                image_url: i.product.imageUrl,
                brand: i.product.brand,
                rating: i.product.rating,
            },
        }));
    }
    async toggle(req, productId) {
        const product = await this.productRepo.findOne({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const existing = await this.wishlistRepo.findOne({
            where: { user: { id: req.user.id }, product: { id: productId } },
        });
        if (existing) {
            await this.wishlistRepo.delete(existing.id);
            return { added: false, product_id: productId };
        }
        await this.wishlistRepo.save(this.wishlistRepo.create({ user: req.user, product }));
        return { added: true, product_id: productId };
    }
    async remove(req, productId) {
        const existing = await this.wishlistRepo.findOne({
            where: { user: { id: req.user.id }, product: { id: productId } },
        });
        if (!existing)
            throw new common_1.NotFoundException('Item not in wishlist');
        await this.wishlistRepo.delete(existing.id);
        return { deleted: true, product_id: productId };
    }
};
exports.WishlistController = WishlistController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: "List user's wishlist items" }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('toggle/:productId'),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle product in wishlist (add if absent, remove if present)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('productId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "toggle", null);
__decorate([
    (0, common_1.Delete)(':productId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove a product from wishlist by product ID' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('productId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "remove", null);
exports.WishlistController = WishlistController = __decorate([
    (0, swagger_1.ApiTags)('wishlist'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard),
    (0, common_1.Controller)('wishlist'),
    __param(0, (0, typeorm_1.InjectRepository)(wishlist_item_entity_1.WishlistItem)),
    __param(1, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], WishlistController);
//# sourceMappingURL=wishlist.controller.js.map