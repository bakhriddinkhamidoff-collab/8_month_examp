import {
  BadRequestException,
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
import { Address } from '../entities/address.entity';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Payment, PaymentMethod } from '../entities/payment.entity';
import { ShippingMethod } from '../entities/shipping-method.entity';
import { User } from '../entities/user.entity';

@ApiTags('checkout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class OrdersController {
  constructor(
    @InjectRepository(Address) private addressRepo: Repository<Address>,
    @InjectRepository(ShippingMethod) private shippingRepo: Repository<ShippingMethod>,
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private cartItemRepo: Repository<CartItem>,
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
  ) {}

  // ── Addresses ──────────────────────────────────────────────────

  @Get('addresses')
  @ApiOperation({ summary: "List user's saved addresses" })
  async listAddresses(@Req() req: { user: User }) {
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

  @Post('addresses')
  @ApiOperation({ summary: 'Save a new delivery address' })
  @ApiBody({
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
  })
  async createAddress(@Req() req: { user: User }, @Body() body: Partial<Address>) {
    if (body.isDefault) {
      await this.addressRepo.update({ user: { id: req.user.id } }, { isDefault: false });
    }
    const saved = await this.addressRepo.save(
      this.addressRepo.create({ ...body, user: req.user }),
    );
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

  @Get('addresses/:id')
  @ApiOperation({ summary: 'Get a single address by ID' })
  async getAddress(@Req() req: { user: User }, @Param('id', ParseIntPipe) id: number) {
    const a = await this.addressRepo.findOne({
      where: { id, user: { id: req.user.id } },
    });
    if (!a) throw new NotFoundException('Address not found');
    return {
      id: a.id, title: a.title, label: a.label,
      street: a.street, city: a.city, state: a.state,
      zip_code: a.zipCode, phone: a.phone, is_default: a.isDefault,
    };
  }

  @Patch('addresses/:id')
  @ApiOperation({ summary: 'Update an address' })
  async updateAddress(
    @Req() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<Address>,
  ) {
    await this.addressRepo.update({ id, user: { id: req.user.id } }, body);
    return this.getAddress(req, id);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: 'Delete an address' })
  async deleteAddress(@Req() req: { user: User }, @Param('id', ParseIntPipe) id: number) {
    await this.addressRepo.delete({ id, user: { id: req.user.id } });
    return { deleted: true };
  }

  // ── Shipping methods ───────────────────────────────────────────

  @Get('shipping-methods')
  @ApiOperation({ summary: 'List available shipping methods (free, express, scheduled)' })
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

  // ── Checkout ──────────────────────────────────────────────────

  @Post('checkout')
  @ApiOperation({ summary: 'Place an order from current cart' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['address_id', 'shipping_method_id'],
      properties: {
        address_id: { type: 'number', example: 1 },
        shipping_method_id: { type: 'number', example: 1 },
        scheduled_date: { type: 'string', example: '2025-06-15', description: 'Required for scheduled shipping' },
      },
    },
  })
  async checkout(
    @Req() req: { user: User },
    @Body() body: { address_id: number; shipping_method_id: number; scheduled_date?: string },
  ) {
    const address = await this.addressRepo.findOne({
      where: { id: body.address_id, user: { id: req.user.id } },
    });
    if (!address) throw new NotFoundException('Address not found');

    const shipping = await this.shippingRepo.findOne({
      where: { id: body.shipping_method_id, isActive: true },
    });
    if (!shipping) throw new NotFoundException('Shipping method not found');

    const cart = await this.cartRepo.findOne({
      where: { user: { id: req.user.id } },
      relations: ['items', 'items.product'],
    });
    if (!cart?.items?.length) throw new BadRequestException('Cart is empty');

    const subtotal = cart.items.reduce(
      (s, i) => s + Number(i.product.price) * i.quantity,
      0,
    );
    const tax = 50;
    const shippingCost = Number(shipping.price);
    const total = subtotal + tax + shippingCost;

    const order = await this.orderRepo.save(
      this.orderRepo.create({
        user: req.user,
        address,
        shippingMethod: shipping,
        subtotal,
        tax,
        shippingCost,
        total,
        scheduledDate: body.scheduled_date,
        status: OrderStatus.PENDING,
      }),
    );

    for (const item of cart.items) {
      await this.orderItemRepo.save(
        this.orderItemRepo.create({
          order,
          product: item.product,
          quantity: item.quantity,
          price: item.product.price,
        }),
      );
    }
    await this.cartItemRepo.delete({ cart: { id: cart.id } });

    return this.findOrder(order.id, req.user);
  }

  // ── Orders ─────────────────────────────────────────────────────

  @Get('orders')
  @ApiOperation({ summary: "List user's orders" })
  async orders(@Req() req: { user: User }) {
    return this.orderRepo.find({
      where: { user: { id: req.user.id } },
      relations: ['items', 'items.product', 'address', 'shippingMethod', 'payment'],
      order: { createdAt: 'DESC' },
    });
  }

  // ── Payments ───────────────────────────────────────────────────

  @Post('payments')
  @ApiOperation({ summary: 'Pay for an existing order (card / paypal / paypal_credit)' })
  @ApiBody({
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
  })
  async pay(
    @Req() req: { user: User },
    @Body()
    body: {
      order_id: number;
      method?: PaymentMethod;
      cardholder_name?: string;
      card_number?: string;
    },
  ) {
    const order = await this.orderRepo.findOne({
      where: { id: body.order_id, user: { id: req.user.id } },
      relations: ['payment'],
    });
    if (!order) throw new NotFoundException('Order not found');

    let payment = order.payment;
    const lastFour = body.card_number?.slice(-4) || '';
    if (!payment) {
      payment = await this.paymentRepo.save(
        this.paymentRepo.create({
          order,
          method: body.method || PaymentMethod.CARD,
          cardholderName: body.cardholder_name,
          cardLastFour: lastFour,
        }),
      );
    }
    payment.isPaid = true;
    payment.paidAt = new Date();
    await this.paymentRepo.save(payment);
    order.status = OrderStatus.PAID;
    await this.orderRepo.save(order);
    return payment;
  }

  private async findOrder(id: number, user: User) {
    return this.orderRepo.findOne({
      where: { id, user: { id: user.id } },
      relations: ['items', 'items.product', 'address', 'shippingMethod', 'payment'],
    });
  }
}
