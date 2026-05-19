import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum ShippingType {
  FREE = 'free',
  EXPRESS = 'express',
  SCHEDULED = 'scheduled',
}

@Entity('shipping_methods')
export class ShippingMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'varchar', unique: true })
  type: ShippingType;

  @Column()
  description: string;

  @Column({ type: 'decimal', precision: 8, scale: 2, default: 0 })
  price: number;

  @Column({ default: 3 })
  estimatedDays: number;

  @Column({ default: true })
  isActive: boolean;
}
