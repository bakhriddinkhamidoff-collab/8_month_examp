import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class CartController {
  constructor(
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private itemRepo: Repository<CartItem>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  private async getCart(user: User) {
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

  private format(cart: Cart) {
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

  @Get('cart')
  @ApiOperation({ summary: 'Get current user cart' })
  async get(@Req() req: { user: User }) {
    return this.format(await this.getCart(req.user));
  }

  @Post('cart/add')
  @ApiOperation({ summary: 'Add a product to cart (increments qty if already present)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['product_id'],
      properties: {
        product_id: { type: 'number', example: 1 },
        quantity: { type: 'number', example: 1 },
      },
    },
  })
  async add(
    @Req() req: { user: User },
    @Body() body: { product_id: number; quantity?: number },
  ) {
    const cart = await this.getCart(req.user);
    const product = await this.productRepo.findOne({
      where: { id: body.product_id, isActive: true },
    });
    if (!product) throw new NotFoundException('Product not found');

    let item = await this.itemRepo.findOne({
      where: { cart: { id: cart.id }, product: { id: product.id } },
      relations: ['product'],
    });
    const qty = body.quantity ?? 1;
    if (item) {
      item.quantity += qty;
    } else {
      item = this.itemRepo.create({ cart, product, quantity: qty });
    }
    await this.itemRepo.save(item);
    return this.format(await this.getCart(req.user));
  }

  @Patch('cart/items/:id')
  @ApiOperation({ summary: 'Update cart item quantity (set to 0 to remove)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['quantity'],
      properties: { quantity: { type: 'number', example: 3 } },
    },
  })
  async update(
    @Req() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { quantity: number },
  ) {
    const cart = await this.getCart(req.user);
    const item = await this.itemRepo.findOne({
      where: { id, cart: { id: cart.id } },
    });
    if (!item) throw new NotFoundException('Cart item not found');
    if (body.quantity < 1) {
      await this.itemRepo.delete(item.id);
    } else {
      item.quantity = body.quantity;
      await this.itemRepo.save(item);
    }
    return this.format(await this.getCart(req.user));
  }

  @Delete('cart/items/:id/delete')
  @ApiOperation({ summary: 'Remove a specific item from cart' })
  async remove(
    @Req() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
  ) {
    const cart = await this.getCart(req.user);
    await this.itemRepo.delete({ id, cart: { id: cart.id } });
    return this.format(await this.getCart(req.user));
  }
}
