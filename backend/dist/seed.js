"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const bcrypt = __importStar(require("bcrypt"));
const app_module_1 = require("./app.module");
const address_entity_1 = require("./entities/address.entity");
const cart_entity_1 = require("./entities/cart.entity");
const category_entity_1 = require("./entities/category.entity");
const product_entity_1 = require("./entities/product.entity");
const shipping_method_entity_1 = require("./entities/shipping-method.entity");
const user_entity_1 = require("./entities/user.entity");
const IMAGES = {
    'iphone-14-pro-max': 'https://images.unsplash.com/photo-1695048133142-7a80363d8d72?w=600&q=80',
    'airpods-max-silver': 'https://images.unsplash.com/photo-1606841471507-56b195de7e95?w=600&q=80',
    'apple-watch-series-9': 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600&q=80',
    'iphone-14-pro-gold': 'https://images.unsplash.com/photo-1678685888221-48a89a84f2a9?w=600&q=80',
    'galaxy-z-fold5': 'https://images.unsplash.com/photo-1610945415295-d9bbf067ebb6?w=600&q=80',
    'ipad-9': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
};
async function seed() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const users = app.get((0, typeorm_1.getRepositoryToken)(user_entity_1.User));
    const carts = app.get((0, typeorm_1.getRepositoryToken)(cart_entity_1.Cart));
    const categories = app.get((0, typeorm_1.getRepositoryToken)(category_entity_1.Category));
    const products = app.get((0, typeorm_1.getRepositoryToken)(product_entity_1.Product));
    const shipping = app.get((0, typeorm_1.getRepositoryToken)(shipping_method_entity_1.ShippingMethod));
    const addresses = app.get((0, typeorm_1.getRepositoryToken)(address_entity_1.Address));
    let admin = await users.findOne({ where: { username: 'admin' } });
    if (!admin) {
        admin = await users.save(users.create({
            username: 'admin',
            email: 'admin@cyber.uz',
            password: await bcrypt.hash('admin123', 10),
            role: user_entity_1.UserRole.ADMIN,
        }));
        console.log('Admin: admin / admin123');
    }
    let client = await users.findOne({ where: { username: 'client' } });
    if (!client) {
        client = await users.save(users.create({
            username: 'client',
            email: 'client@cyber.uz',
            password: await bcrypt.hash('client123', 10),
            role: user_entity_1.UserRole.CLIENT,
        }));
        await carts.save(carts.create({ user: client }));
        console.log('Client: client / client123');
    }
    let cat = await categories.findOne({ where: { slug: 'smartphones' } });
    if (!cat) {
        cat = await categories.save(categories.create({ name: 'Smartphones', slug: 'smartphones' }));
    }
    const productData = [
        {
            slug: 'iphone-14-pro-max',
            name: 'Apple iPhone 14 Pro Max 128Gb Deep Purple',
            price: 1399,
            oldPrice: 1499,
        },
        { slug: 'airpods-max-silver', name: 'AirPods Max Silver', price: 549 },
        {
            slug: 'apple-watch-series-9',
            name: 'Apple Watch Series 9 GPS 41mm Starlight Aluminium',
            price: 399,
        },
        {
            slug: 'iphone-14-pro-gold',
            name: 'Apple iPhone 14 Pro 512GB Gold',
            price: 1437,
        },
        {
            slug: 'galaxy-z-fold5',
            name: 'Samsung Galaxy Z Fold5',
            price: 1799,
            brand: 'Samsung',
        },
        {
            slug: 'ipad-9',
            name: 'Apple iPad 9 10.9" 64GB Wi-Fi Silver',
            price: 398,
        },
    ];
    for (const p of productData) {
        const exists = await products.findOne({ where: { slug: p.slug } });
        if (!exists) {
            await products.save(products.create({
                ...p,
                brand: p.brand || 'Apple',
                category: cat,
                imageUrl: '',
                description: 'Premium gadget with fast delivery across Uzbekistan.',
            }));
        }
        else {
            exists.imageUrl = '';
            exists.name = p.name;
            exists.price = p.price;
            if (p.oldPrice)
                exists.oldPrice = p.oldPrice;
            await products.save(exists);
        }
    }
    const methods = [
        {
            type: shipping_method_entity_1.ShippingType.FREE,
            name: 'Free',
            description: 'Regular shipment',
            price: 0,
            estimatedDays: 5,
        },
        {
            type: shipping_method_entity_1.ShippingType.EXPRESS,
            name: 'Express',
            description: 'Get your delivery as soon as possible',
            price: 8.5,
            estimatedDays: 1,
        },
        {
            type: shipping_method_entity_1.ShippingType.SCHEDULED,
            name: 'Schedule',
            description: 'Pick a date when you want to get your delivery',
            price: 0,
            estimatedDays: 7,
        },
    ];
    for (const m of methods) {
        const exists = await shipping.findOne({ where: { type: m.type } });
        if (!exists)
            await shipping.save(shipping.create(m));
    }
    if (client) {
        const count = await addresses.count({ where: { user: { id: client.id } } });
        if (count === 0) {
            await addresses.save([
                addresses.create({
                    user: client,
                    title: '2118 Thornridge',
                    label: address_entity_1.AddressLabel.HOME,
                    street: '2118 Thornridge Cir.',
                    city: 'Syracuse',
                    state: 'Connecticut',
                    zipCode: '33123',
                    phone: '(209) 555-0104',
                    isDefault: true,
                }),
                addresses.create({
                    user: client,
                    title: 'Headoffice',
                    label: address_entity_1.AddressLabel.OFFICE,
                    street: '2715 Ash Dr.',
                    city: 'San Jose',
                    state: 'South Dakota',
                    zipCode: '83475',
                    phone: '(704) 555-0127',
                }),
            ]);
        }
    }
    console.log('✅ Seed completed — Unsplash images updated');
    await app.close();
}
seed();
//# sourceMappingURL=seed.js.map