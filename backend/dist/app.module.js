"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const typeorm_1 = require("@nestjs/typeorm");
const auth_controller_1 = require("./auth/auth.controller");
const auth_service_1 = require("./auth/auth.service");
const guards_1 = require("./auth/guards");
const jwt_strategy_1 = require("./auth/jwt.strategy");
const cart_controller_1 = require("./cart/cart.controller");
const address_entity_1 = require("./entities/address.entity");
const cart_item_entity_1 = require("./entities/cart-item.entity");
const cart_entity_1 = require("./entities/cart.entity");
const category_entity_1 = require("./entities/category.entity");
const order_item_entity_1 = require("./entities/order-item.entity");
const order_entity_1 = require("./entities/order.entity");
const payment_entity_1 = require("./entities/payment.entity");
const product_entity_1 = require("./entities/product.entity");
const shipping_method_entity_1 = require("./entities/shipping-method.entity");
const user_entity_1 = require("./entities/user.entity");
const wishlist_item_entity_1 = require("./entities/wishlist-item.entity");
const orders_controller_1 = require("./orders/orders.controller");
const products_controller_1 = require("./products/products.controller");
const wishlist_controller_1 = require("./wishlist/wishlist.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot({
                type: 'sqlite',
                database: 'cyber.db',
                entities: [
                    user_entity_1.User,
                    category_entity_1.Category,
                    product_entity_1.Product,
                    address_entity_1.Address,
                    shipping_method_entity_1.ShippingMethod,
                    cart_entity_1.Cart,
                    cart_item_entity_1.CartItem,
                    order_entity_1.Order,
                    order_item_entity_1.OrderItem,
                    payment_entity_1.Payment,
                    wishlist_item_entity_1.WishlistItem,
                ],
                synchronize: true,
            }),
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                category_entity_1.Category,
                product_entity_1.Product,
                address_entity_1.Address,
                shipping_method_entity_1.ShippingMethod,
                cart_entity_1.Cart,
                cart_item_entity_1.CartItem,
                order_entity_1.Order,
                order_item_entity_1.OrderItem,
                payment_entity_1.Payment,
                wishlist_item_entity_1.WishlistItem,
            ]),
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.register({
                secret: process.env.JWT_SECRET || 'cyber-secret-change-me',
                signOptions: { expiresIn: '30m' },
            }),
        ],
        controllers: [
            auth_controller_1.AuthController,
            auth_controller_1.ProfileController,
            products_controller_1.ProductsController,
            cart_controller_1.CartController,
            orders_controller_1.OrdersController,
            wishlist_controller_1.WishlistController,
        ],
        providers: [
            auth_service_1.AuthService,
            jwt_strategy_1.JwtStrategy,
            { provide: core_1.APP_GUARD, useClass: guards_1.JwtAuthGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map