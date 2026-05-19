import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from './category.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  oldPrice: number;

  @Column({ default: 'Apple' })
  brand: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ default: 100 })
  stock: number;

  @Column({ type: 'decimal', precision: 3, scale: 1, default: 4.8 })
  rating: number;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Category, (c) => c.products, { nullable: true })
  category: Category;

  @CreateDateColumn()
  createdAt: Date;
}
