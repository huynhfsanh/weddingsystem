export type Role = "ADMIN" | "STAFF" | "CUSTOMER";
export interface User { id: string; email: string; fullName: string; phone?: string; avatarUrl?: string | null; status: string; role: { code: Role; name: string } }
export interface CatalogItem { id: string; name: string; type: string; description?: string; imageUrl?: string; unit: string; unitPrice: string | number; isActive: boolean }
export interface PackageImage { id: string; packageId: string; url: string; altText?: string; sortOrder: number; isCover: boolean }
export interface WeddingPackage { id: string; name: string; slug: string; style: string; description: string; imageUrl?: string; basePrice: string | number; standardTables: number; isFeatured: boolean; isActive: boolean; packageItems?: Array<{ catalogItem: CatalogItem; quantity: number; isRequired: boolean }>; images?: PackageImage[] }
export interface MenuDish { id: string; comboId: string; name: string; referenceUrl?: string; imageUrl?: string; description?: string; sortOrder: number; isActive: boolean; combo?: Pick<MenuCombo, "id" | "name" | "groupName"> }
export interface MenuCombo { id: string; code: string; name: string; groupName: string; description?: string; pricePerTable: string | number; sortOrder: number; isActive: boolean; dishes: MenuDish[] }
export interface ContractMenuItem { id: string; originalDishName: string; selectedDishName: string; referenceUrl?: string; imageUrl?: string; isReplacement: boolean; sortOrder: number }
export interface ContractSignature { id: string; signerName: string; signatureUrl: string; documentHash: string; consentVersion: string; signedAt: string }
export interface PayOSCheckoutData { bin?: string; orderCode: number; paymentLinkId: string; checkoutUrl: string; qrCode: string; accountNumber: string; accountName: string; amount: number; description: string; status: string; expiredAt?: number | null }
export interface Payment { bankTransactions?: Array<{ provider: string; providerReference: string; amount: string | number; createdAt: string }>; id: string; transactionCode: string; transferContent: string; type: string; expectedAmount: string | number; receivedAmount: string | number; status: string; createdAt: string; metadata?: { payos?: PayOSCheckoutData } }
export interface SettlementReport { id: string; description: string; status: string; approvedCost?: string | number | null }
export interface Contract { damageAmount?: string | number; handedOverAt?: string | null; settlement?: { note: string; reports: SettlementReport[] } | null; damageReports?: SettlementReport[]; pricingVersion?: number; id: string; contractCode: string; customerId: string; hostName: string; hostPhone: string; tableCount: number; setupDate: string; eventDate: string; address: string; formattedAddress?: string; latitude?: string; longitude?: string; notes?: string; depositRate: string | number; totalAmount: string | number; depositAmount: string | number; paidAmount: string | number; remainingAmount: string | number; status: string; weddingPackage: WeddingPackage; menuCombo?: MenuCombo; menuItems: ContractMenuItem[]; signature?: ContractSignature; payments: Payment[]; customer?: Pick<User, "id" | "fullName" | "email" | "phone">; items?: Array<{ id: string; itemName: string; quantity: number; lineTotal: string | number }> }
export interface Assignment { id: string; title: string; startTime: string; endTime: string; wageAmount: string | number; status: string; actualCheckin?: string; actualCheckout?: string; paidAt?: string; staff: Pick<User, "id" | "fullName" | "phone" | "email">; staffRate: { id: string; jobName: string }; contract: Contract; photos: Array<{ id: string; type: string; url: string; note?: string }> }

export type AttendanceState = "NONE" | "PENDING" | "APPROVED" | "REJECTED";
export interface AttendanceShift {
  id: string; title: string; startTime: string; endTime: string; status: string;
  staff: { id: string; fullName: string }; contract: { contractCode: string; status: string };
  attendance: { id: string; status: Exclude<AttendanceState, "NONE">; workDate: string; rejectionReason?: string; reviewedAt?: string; reviewer?: { fullName: string } } | null;
}
