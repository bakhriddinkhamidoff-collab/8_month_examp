import {
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { WishlistItem } from '../entities/wishlist-item.entity';

@ApiTags('wishlist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('wishlist')
export class WishlistController {
  constructor(
    @InjectRepository(WishlistItem) private wishlistRepo: Repository<WishlistItem>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  @Get()
  @ApiOperation({ summary: "List user's wishlist items" })
  async list(@Req() req: { user: User }) {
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

  @Post('toggle/:productId')
  @ApiOperation({ summary: 'Toggle product in wishlist (add if absent, remove if present)' })
  async toggle(
    @Req() req: { user: User },
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    const existing = await this.wishlistRepo.findOne({
      where: { user: { id: req.user.id }, product: { id: productId } },
    });

    if (existing) {
      await this.wishlistRepo.delete(existing.id);
      return { added: false, product_id: productId };
    }

    await this.wishlistRepo.save(
      this.wishlistRepo.create({ user: req.user, product }),
    );
    return { added: true, product_id: productId };
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove a product from wishlist by product ID' })
  async remove(
    @Req() req: { user: User },
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    const existing = await this.wishlistRepo.findOne({
      where: { user: { id: req.user.id }, product: { id: productId } },
    });
    if (!existing) throw new NotFoundException('Item not in wishlist');
    await this.wishlistRepo.delete(existing.id);
    return { deleted: true, product_id: productId };
  }
}
