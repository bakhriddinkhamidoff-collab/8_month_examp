import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminGuard, JwtAuthGuard, Public } from '../auth/guards';
import { Category } from '../entities/category.entity';
import { Product } from '../entities/product.entity';

@ApiTags('products')
@Controller()
export class ProductsController {
  constructor(
    @InjectRepository(Product) private products: Repository<Product>,
    @InjectRepository(Category) private categories: Repository<Category>,
  ) {}

  @Public()
  @Get('products')
  @ApiOperation({ summary: 'List products with filtering, search, sorting & pagination' })
  @ApiQuery({ name: 'search', required: false, description: 'Search by name or brand' })
  @ApiQuery({ name: 'brand', required: false, description: 'Comma-separated brand names' })
  @ApiQuery({ name: 'category', required: false, description: 'Category slug' })
  @ApiQuery({ name: 'sort', required: false, enum: ['price_asc', 'price_desc', 'rating', 'newest'] })
  @ApiQuery({ name: 'min_price', required: false })
  @ApiQuery({ name: 'max_price', required: false })
  @ApiQuery({ name: 'page', required: false, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, description: 'Default: 12, max: 50' })
  async list(
    @Query('search') search?: string,
    @Query('brand') brand?: string,
    @Query('category') category?: string,
    @Query('sort') sort?: string,
    @Query('min_price') minPrice?: string,
    @Query('max_price') maxPrice?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const qb = this.products
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.category', 'category')
      .where('p.isActive = :active', { active: true });

    if (brand) {
      const brands = brand.split(',').map((b) => b.trim());
      qb.andWhere('p.brand IN (:...brands)', { brands });
    }
    if (category) qb.andWhere('category.slug = :category', { category });
    if (search) qb.andWhere('(p.name LIKE :s OR p.brand LIKE :s)', { s: `%${search}%` });
    if (minPrice) qb.andWhere('p.price >= :minPrice', { minPrice: Number(minPrice) });
    if (maxPrice) qb.andWhere('p.price <= :maxPrice', { maxPrice: Number(maxPrice) });

    if (sort === 'price_asc') qb.orderBy('p.price', 'ASC');
    else if (sort === 'price_desc') qb.orderBy('p.price', 'DESC');
    else if (sort === 'rating') qb.orderBy('p.rating', 'DESC');
    else qb.orderBy('p.createdAt', 'DESC');

    const pageNum = Math.max(1, parseInt(page || '1', 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit || '12', 10)));
    const total = await qb.getCount();
    qb.skip((pageNum - 1) * limitNum).take(limitNum);

    const items = await qb.getMany();
    return {
      results: items.map((p) => this.toListDto(p)),
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    };
  }

  @Public()
  @Get('brands')
  @ApiOperation({ summary: 'Get distinct list of active product brands' })
  async brands() {
    const result = await this.products
      .createQueryBuilder('p')
      .select('DISTINCT p.brand', 'brand')
      .where('p.isActive = :active', { active: true })
      .getRawMany();
    return result.map((r) => r.brand).filter(Boolean);
  }

  @Public()
  @Get('categories')
  @ApiOperation({ summary: 'Get all product categories' })
  async listCategories() {
    return this.categories.find();
  }

  @Public()
  @Get('products/:slug')
  @ApiOperation({ summary: 'Get a single product by slug' })
  async one(@Param('slug') slug: string) {
    const p = await this.products.findOne({
      where: { slug, isActive: true },
      relations: ['category'],
    });
    if (!p) throw new NotFoundException('Product not found');
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      old_price: p.oldPrice,
      brand: p.brand,
      image_url: p.imageUrl ?? null,
      stock: p.stock,
      rating: p.rating,
      category: p.category
        ? { id: p.category.id, name: p.category.name, slug: p.category.slug }
        : null,
    };
  }

  // ── Admin endpoints ─────────────────────────────────────────────

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('admin/products')
  @ApiOperation({ summary: '[Admin] List all products including inactive' })
  adminList() {
    return this.products
      .find({ relations: ['category'] })
      .then((items) => items.map((p) => this.toListDto(p)));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('admin/products')
  @ApiOperation({ summary: '[Admin] Create a new product' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'slug', 'price'],
      properties: {
        name: { type: 'string', example: 'iPhone 15 Pro' },
        slug: { type: 'string', example: 'iphone-15-pro' },
        price: { type: 'number', example: 999 },
        old_price: { type: 'number', example: 1099 },
        brand: { type: 'string', example: 'Apple' },
        image_url: { type: 'string' },
        description: { type: 'string' },
        category_id: { type: 'number' },
        stock: { type: 'number', example: 50 },
      },
    },
  })
  async create(
    @Body()
    body: {
      name: string;
      slug: string;
      price: number;
      brand?: string;
      image_url?: string;
      description?: string;
      category_id?: number;
      old_price?: number;
      stock?: number;
    },
  ) {
    let category: Category | null = null;
    if (body.category_id) {
      category = await this.categories.findOne({ where: { id: body.category_id } });
    }

    const product = this.products.create({
      name: body.name,
      slug: body.slug,
      description: body.description,
      price: Number(body.price),
      oldPrice: body.old_price ? Number(body.old_price) : undefined,
      brand: body.brand ?? 'Apple',
      imageUrl: body.image_url,
      stock: body.stock ?? 100,
      category: category ?? undefined,
    });

    return this.products.save(product);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete('admin/products/:id')
  @ApiOperation({ summary: '[Admin] Delete a product by ID' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.products.delete(id);
    return { deleted: true };
  }

  private toListDto(p: Product) {
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      old_price: p.oldPrice,
      brand: p.brand,
      image_url: p.imageUrl ?? null,
      rating: p.rating,
      stock: p.stock,
      isActive: p.isActive,
      category_name: p.category?.name ?? null,
      category_id: p.category?.id ?? null,
    };
  }
}
