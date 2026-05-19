import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { AppModule } from './app.module';
import { Address, AddressLabel } from './entities/address.entity';
import { Cart } from './entities/cart.entity';
import { Category } from './entities/category.entity';
import { Product } from './entities/product.entity';
import {
  ShippingMethod,
  ShippingType,
} from './entities/shipping-method.entity';
import { User, UserRole } from './entities/user.entity';

// Unsplash direct image links — always work, no hotlink protection
const IMAGES: Record<string, string> = {
  'iphone-14-pro-max':
    'https://images.unsplash.com/photo-1695048133142-7a80363d8d72?w=600&q=80',
  'airpods-max-silver':
    'https://images.unsplash.com/photo-1606841471507-56b195de7e95?w=600&q=80',
  'apple-watch-series-9':
    'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600&q=80',
  'iphone-14-pro-gold':
    'https://images.unsplash.com/photo-1678685888221-48a89a84f2a9?w=600&q=80',
  'galaxy-z-fold5':
    'https://images.unsplash.com/photo-1610945415295-d9bbf067ebb6?w=600&q=80',
  'ipad-9':
    'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
};

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const users = app.get<Repository<User>>(getRepositoryToken(User));
  const carts = app.get<Repository<Cart>>(getRepositoryToken(Cart));
  const categories = app.get<Repository<Category>>(getRepositoryToken(Category));
  const products = app.get<Repository<Product>>(getRepositoryToken(Product));
  const shipping = app.get<Repository<ShippingMethod>>(
    getRepositoryToken(ShippingMethod),
  );
  const addresses = app.get<Repository<Address>>(getRepositoryToken(Address));

  let admin = await users.findOne({ where: { username: 'admin' } });
  if (!admin) {
    admin = await users.save(
      users.create({
        username: 'admin',
        email: 'admin@cyber.uz',
        password: await bcrypt.hash('admin123', 10),
        role: UserRole.ADMIN,
      }),
    );
    console.log('Admin: admin / admin123');
  }

  let client = await users.findOne({ where: { username: 'client' } });
  if (!client) {
    client = await users.save(
      users.create({
        username: 'client',
        email: 'client@cyber.uz',
        password: await bcrypt.hash('client123', 10),
        role: UserRole.CLIENT,
      }),
    );
    await carts.save(carts.create({ user: client }));
    console.log('Client: client / client123');
  }

  let cat = await categories.findOne({ where: { slug: 'smartphones' } });
  if (!cat) {
    cat = await categories.save(
      categories.create({ name: 'Smartphones', slug: 'smartphones' }),
    );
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
      await products.save(
        products.create({
          ...p,
          brand: p.brand || 'Apple',
          category: cat,
          imageUrl: null,
          description: 'Premium gadget with fast delivery across Uzbekistan.',
        }),
      );
    } else {
      // Remove imageUrl to use SVG placeholder in frontend
      exists.imageUrl = null;
      exists.name = p.name;
      exists.price = p.price;
      if (p.oldPrice) exists.oldPrice = p.oldPrice;
      await products.save(exists);
    }
  }

  const methods = [
    {
      type: ShippingType.FREE,
      name: 'Free',
      description: 'Regular shipment',
      price: 0,
      estimatedDays: 5,
    },
    {
      type: ShippingType.EXPRESS,
      name: 'Express',
      description: 'Get your delivery as soon as possible',
      price: 8.5,
      estimatedDays: 1,
    },
    {
      type: ShippingType.SCHEDULED,
      name: 'Schedule',
      description: 'Pick a date when you want to get your delivery',
      price: 0,
      estimatedDays: 7,
    },
  ];

  for (const m of methods) {
    const exists = await shipping.findOne({ where: { type: m.type } });
    if (!exists) await shipping.save(shipping.create(m));
  }

  if (client) {
    const count = await addresses.count({ where: { user: { id: client.id } } });
    if (count === 0) {
      await addresses.save([
        addresses.create({
          user: client,
          title: '2118 Thornridge',
          label: AddressLabel.HOME,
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
          label: AddressLabel.OFFICE,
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
