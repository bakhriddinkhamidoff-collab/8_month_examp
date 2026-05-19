import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';

export enum PaymentMethod {
  CARD = 'card',
  PAYPAL = 'paypal',
  PAYPAL_CREDIT = 'paypal_credit',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Order, (o) => o.payment, { onDelete: 'CASCADE' })
  @JoinColumn()
  order: Order;

  @Column({ type: 'varchar', default: PaymentMethod.CARD })
  method: PaymentMethod;

  @Column({ nullable: true })
  cardholderName: string;

  @Column({ nullable: true })
  cardLastFour: string;

  @Column({ default: false })
  isPaid: boolean;

  @Column({ type: 'datetime', nullable: true })
  paidAt: Date;
}
