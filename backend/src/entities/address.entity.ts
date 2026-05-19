import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

export enum AddressLabel {
  HOME = 'HOME',
  OFFICE = 'OFFICE',
}

@Entity('addresses')
export class Address {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (u) => u.addresses, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  title: string;

  @Column({ type: 'varchar', default: AddressLabel.HOME })
  label: AddressLabel;

  @Column()
  street: string;

  @Column()
  city: string;

  @Column()
  state: string;

  @Column()
  zipCode: string;

  @Column()
  phone: string;

  @Column({ default: false })
  isDefault: boolean;
}
