import { Order } from './order.entity';
export declare enum PaymentMethod {
    CARD = "card",
    PAYPAL = "paypal",
    PAYPAL_CREDIT = "paypal_credit"
}
export declare class Payment {
    id: number;
    order: Order;
    method: PaymentMethod;
    cardholderName: string;
    cardLastFour: string;
    isPaid: boolean;
    paidAt: Date;
}
