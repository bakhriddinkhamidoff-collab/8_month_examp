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
exports.OrdersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const guards_1 = require("../auth/guards");
const address_entity_1 = require("../entities/address.entity");
const cart_entity_1 = require("../entities/cart.entity");
const cart_item_entity_1 = require("../entities/cart-item.entity");
const order_entity_1 = require("../entities/order.entity");
const order_item_entity_1 = require("../entities/order-item.entity");
const payment_entity_1 = require("../entities/payment.entity");
const shipping_method_entity_1 = require("../entities/shipping-method.entity");
let OrdersController = class OrdersController {
    constructor(addressRepo, shippingRepo, cartRepo, cartItemRepo, orderRepo, orderItemRepo, paymentRepo) {
        this.addressRepo = addressRepo;
        this.shippingRepo = shippingRepo;
        this.cartRepo = cartRepo;
        this.cartItemRepo = cartItemRepo;
        this.orderRepo = orderRepo;
        this.orderItemRepo = orderItemRepo;
        this.paymentRepo = paymentRepo;
    }
    async listAddresses(req) {
        const list = await this.addressRepo.find({
            where: { user: { id: req.user.id } },
        });
        return list.map((a) => ({
            id: a.id,
            title: a.title,
            label: a.label,
            street: a.street,
            city: a.city,
            state: a.state,
            zip_code: a.zipCode,
            phone: a.phone,
            is_default: a.isDefault,
        }));
    }
    async createAddress(req, body) {
        if (body.isDefault) {
            await this.addressRepo.update({ user: { id: req.user.id } }, { isDefault: false });
        }
        const saved = await this.addressRepo.save(this.addressRepo.create({ ...body, user: req.user }));
        return {
            id: saved.id,
            title: saved.title,
            label: saved.label,
            street: saved.street,
            city: saved.city,
            state: saved.state,
            zip_code: saved.zipCode,
            phone: saved.phone,
            is_default: saved.isDefault,
        };
    }
    async getAddress(req, id) {
        const a = await this.addressRepo.findOne({
            where: { id, user: { id: req.user.id } },
        });
        if (!a)
            throw new common_1.NotFoundException('Address not found');
        return {
            id: a.id, title: a.title, label: a.label,
            street: a.street, city: a.city, state: a.state,
            zip_code: a.zipCode, phone: a.phone, is_default: a.isDefault,
        };
    }
    async updateAddress(req, id, body) {
        await this.addressRepo.update({ id, user: { id: req.user.id } }, body);
        return this.getAddress(req, id);
    }
    async deleteAddress(req, id) {
        await this.addressRepo.delete({ id, user: { id: req.user.id } });
        return { deleted: true };
    }
    async shippingMethods() {
        const list = await this.shippingRepo.find({ where: { isActive: true } });
        return list.map((m) => ({
            id: m.id,
            name: m.name,
            type: m.type,
            description: m.description,
            price: String(m.price),
            estimated_days: m.estimatedDays,
        }));
    }
    async checkout(req, body) {
        const address = await this.addressRepo.findOne({
            where: { id: body.address_id, user: { id: req.user.id } },
        });
        if (!address)
            throw new common_1.NotFoundException('Address not found');
        const shipping = await this.shippingRepo.findOne({
            where: { id: body.shipping_method_id, isActive: true },
        });
        if (!shipping)
            throw new common_1.NotFoundException('Shipping method not found');
        const cart = await this.cartRepo.findOne({
            where: { user: { id: req.user.id } },
            relations: ['items', 'items.product'],
        });
        if (!cart?.items?.length)
            throw new common_1.BadRequestException('Cart is empty');
        const subtotal = cart.items.reduce((s, i) => s + Number(i.product.price) * i.quantity, 0);
        const tax = 50;
        const shippingCost = Number(shipping.price);
        const total = subtotal + tax + shippingCost;
        const order = await this.orderRepo.save(this.orderRepo.create({
            user: req.user,
            address,
            shippingMethod: shipping,
            subtotal,
            tax,
            shippingCost,
            total,
            scheduledDate: body.scheduled_date,
            status: order_entity_1.OrderStatus.PENDING,
        }));
        for (const item of cart.items) {
            await this.orderItemRepo.save(this.orderItemRepo.create({
                order,
                product: item.product,
                quantity: item.quantity,
                price: item.product.price,
            }));
        }
        await this.cartItemRepo.delete({ cart: { id: cart.id } });
        return this.findOrder(order.id, req.user);
    }
    async orders(req) {
        return this.orderRepo.find({
            where: { user: { id: req.user.id } },
            relations: ['items', 'items.product', 'address', 'shippingMethod', 'payment'],
            order: { createdAt: 'DESC' },
        });
    }
    async pay(req, body) {
        const order = await this.orderRepo.findOne({
            where: { id: body.order_id, user: { id: req.user.id } },
            relations: ['payment'],
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        let payment = order.payment;
        const lastFour = body.card_number?.slice(-4) || '';
        if (!payment) {
            payment = await this.paymentRepo.save(this.paymentRepo.create({
                order,
                method: body.method || payment_entity_1.PaymentMethod.CARD,
                cardholderName: body.cardholder_name,
                cardLastFour: lastFour,
            }));
        }
        payment.isPaid = true;
        payment.paidAt = new Date();
        await this.paymentRepo.save(payment);
        order.status = order_entity_1.OrderStatus.PAID;
        await this.orderRepo.save(order);
        return payment;
    }
    async findOrder(id, user) {
        return this.orderRepo.findOne({
            where: { id, user: { id: user.id } },
            relations: ['items', 'items.product', 'address', 'shippingMethod', 'payment'],
        });
    }
};
exports.OrdersController = OrdersController;
__decorate([
    (0, common_1.Get)('addresses'),
    (0, swagger_1.ApiOperation)({ summary: "List user's saved addresses" }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "listAddresses", null);
__decorate([
    (0, common_1.Post)('addresses'),
    (0, swagger_1.ApiOperation)({ summary: 'Save a new delivery address' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['title', 'street', 'city', 'state', 'zipCode', 'phone'],
            properties: {
                title: { type: 'string', example: 'Home' },
                label: { type: 'string', enum: ['HOME', 'OFFICE'], example: 'HOME' },
                street: { type: 'string', example: '123 Main St' },
                city: { type: 'string', example: 'Tashkent' },
                state: { type: 'string', example: 'Tashkent' },
                zipCode: { type: 'string', example: '100000' },
                phone: { type: 'string', example: '+998901234567' },
                isDefault: { type: 'boolean' },
            },
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "createAddress", null);
__decorate([
    (0, common_1.Get)('addresses/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single address by ID' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getAddress", null);
__decorate([
    (0, common_1.Patch)('addresses/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update an address' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "updateAddress", null);
__decorate([
    (0, common_1.Delete)('addresses/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an address' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "deleteAddress", null);
__decorate([
    (0, common_1.Get)('shipping-methods'),
    (0, swagger_1.ApiOperation)({ summary: 'List available shipping methods (free, express, scheduled)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "shippingMethods", null);
__decorate([
    (0, common_1.Post)('checkout'),
    (0, swagger_1.ApiOperation)({ summary: 'Place an order from current cart' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['address_id', 'shipping_method_id'],
            properties: {
                address_id: { type: 'number', example: 1 },
                shipping_method_id: { type: 'number', example: 1 },
                scheduled_date: { type: 'string', example: '2025-06-15', description: 'Required for scheduled shipping' },
            },
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "checkout", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, swagger_1.ApiOperation)({ summary: "List user's orders" }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "orders", null);
__decorate([
    (0, common_1.Post)('payments'),
    (0, swagger_1.ApiOperation)({ summary: 'Pay for an existing order (card / paypal / paypal_credit)' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['order_id'],
            properties: {
                order_id: { type: 'number', example: 1 },
                method: { type: 'string', enum: ['card', 'paypal', 'paypal_credit'], default: 'card' },
                cardholder_name: { type: 'string', example: 'John Doe' },
                card_number: { type: 'string', example: '4111111111111111' },
            },
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "pay", null);
exports.OrdersController = OrdersController = __decorate([
    (0, swagger_1.ApiTags)('checkout'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard),
    (0, common_1.Controller)(),
    __param(0, (0, typeorm_1.InjectRepository)(address_entity_1.Address)),
    __param(1, (0, typeorm_1.InjectRepository)(shipping_method_entity_1.ShippingMethod)),
    __param(2, (0, typeorm_1.InjectRepository)(cart_entity_1.Cart)),
    __param(3, (0, typeorm_1.InjectRepository)(cart_item_entity_1.CartItem)),
    __param(4, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(5, (0, typeorm_1.InjectRepository)(order_item_entity_1.OrderItem)),
    __param(6, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map