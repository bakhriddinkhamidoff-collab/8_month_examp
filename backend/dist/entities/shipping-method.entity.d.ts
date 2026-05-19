export declare enum ShippingType {
    FREE = "free",
    EXPRESS = "express",
    SCHEDULED = "scheduled"
}
export declare class ShippingMethod {
    id: number;
    name: string;
    type: ShippingType;
    description: string;
    price: number;
    estimatedDays: number;
    isActive: boolean;
}
