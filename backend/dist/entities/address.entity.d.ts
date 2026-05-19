import { User } from './user.entity';
export declare enum AddressLabel {
    HOME = "HOME",
    OFFICE = "OFFICE"
}
export declare class Address {
    id: number;
    user: User;
    title: string;
    label: AddressLabel;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    isDefault: boolean;
}
