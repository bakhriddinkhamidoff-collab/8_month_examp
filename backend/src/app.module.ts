import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController, ProfileController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtAuthGuard } from './auth/guards';
import { JwtStrategy } from './auth/jwt.strategy';
import { CartController } from './cart/cart.controller';
import { Address } from './entities/address.entity';
import { CartItem } from './entities/cart-item.entity';
import { Cart } from './entities/cart.entity';
import { Category } from './entities/category.entity';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';
import { Payment } from './entities/payment.entity';
import { Product } from './entities/product.entity';
import { ShippingMethod } from './entities/shipping-method.entity';
import { User } from './entities/user.entity';
import { WishlistItem } from './entities/wishlist-item.entity';
import { OrdersController } from './orders/orders.controller';
import { ProductsController } from './products/products.controller';
import { WishlistController } from './wishlist/wishlist.controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'cyber.db',
      entities: [
        User,
        Category,
        Product,
        Address,
        ShippingMethod,
        Cart,
        CartItem,
        Order,
        OrderItem,
        Payment,
        WishlistItem,
      ],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([
      User,
      Category,
      Product,
      Address,
      ShippingMethod,
      Cart,
      CartItem,
      Order,
      OrderItem,
      Payment,
      WishlistItem,
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'cyber-secret-change-me',
      signOptions: { expiresIn: '30m' },
    }),
  ],
  controllers: [
    AuthController,
    ProfileController,
    ProductsController,
    CartController,
    OrdersController,
    WishlistController,
  ],
  providers: [
    AuthService,
    JwtStrategy,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
