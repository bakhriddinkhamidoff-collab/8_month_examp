import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Address } from './address.entity';
import { Cart } from './cart.entity';
import { Order } from './order.entity';

export enum UserRole {
  CLIENT = 'client',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'varchar', default: UserRole.CLIENT })
  role: UserRole;

  @Column({ nullable: true })
  totpSecret: string;

  @Column({ default: false })
  is2faEnabled: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @OneToOne(() => Cart, (c) => c.user)
  cart: Cart;

  @OneToMany(() => Address, (a) => a.user)
  addresses: Address[];

  @OneToMany(() => Order, (o) => o.user)
  orders: Order[];
}
