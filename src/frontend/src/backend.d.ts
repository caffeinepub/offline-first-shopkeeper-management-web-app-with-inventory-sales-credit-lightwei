import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CategoryBreakdown {
    categoryId: bigint;
    categoryName: string;
    hourlyBreakdown: Array<[bigint, bigint]>;
    totalAmount: bigint;
}
export type Time = bigint;
export interface ProductView {
    id: bigint;
    categoryId: bigint;
    stockQuantity: bigint;
    purchaseDates: Array<Time>;
    supplier?: string;
    name: string;
    sellingPrice: bigint;
    costPrice: bigint;
}
export interface DashboardSalesMetrics {
    categoryBreakdown: Array<CategoryBreakdown>;
    totalSales: bigint;
    lastSaleTimestamp?: Time;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface Category {
    id: bigint;
    name: string;
}
export enum PaymentMode {
    upi = "upi",
    cash = "cash",
    credit = "credit"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addStock(productId: bigint, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCategory(name: string): Promise<bigint>;
    createCustomer(name: string, phone: string | null): Promise<bigint>;
    createProduct(name: string, categoryId: bigint, costPrice: bigint, sellingPrice: bigint, initialQuantity: bigint, supplier: string | null): Promise<bigint>;
    deleteCategory(id: bigint): Promise<void>;
    deleteCustomer(id: bigint): Promise<void>;
    deleteProduct(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<Category>>;
    getDashboardSalesMetrics(): Promise<DashboardSalesMetrics>;
    getProductsByCategory(categoryId: bigint): Promise<Array<ProductView>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordPartialPayment(saleId: bigint, amount: bigint): Promise<void>;
    recordSale(items: Array<[bigint, bigint]>, paymentMode: PaymentMode, customerId: bigint | null): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCategory(id: bigint, name: string): Promise<void>;
    updateCustomer(id: bigint, name: string, phone: string | null): Promise<void>;
    updateProduct(id: bigint, name: string, categoryId: bigint, costPrice: bigint, sellingPrice: bigint, supplier: string | null): Promise<void>;
}
