export type PartSource = "shop" | "china";
export type BookingStatus = "pending" | "confirmed" | "in_progress" | "done" | "cancelled";
export type ChinaStatus = "requested" | "quoted" | "ordered" | "shipped" | "arrived" | "ready";
export type { PaymentMethod } from "./payments.js";
import type { PaymentMethod } from "./payments.js";

/** One car a part fits. An empty `years` list means every year of that model. */
export interface Fit { vehicleType?: "BEV" | "HEV"; make: string; model: string; years: number[] }
export interface Part {
  _id: string; name: string; category: string; partNo: string;
  /** Cars this part fits (several allowed) */ fits: Fit[];
  /** Fits every car (oil, bulbs, tools...) */ universal: boolean;
  price: number; stock: number; source: PartSource; leadTimeWeeks?: number;
  /** Cloudinary photo */ imageUrl?: string;
  /** Set when a marketplace seller owns this part; empty for the company's own stock */
  sellerId?: string; sellerName?: string;
}
export interface Booking {
  _id: string; carId: string; valid: boolean; completedAt?: string; customerName: string; phone: string;
  make: string; model: string; year: number; chassisNo?: string;
  service: string; vehicleType?: "BEV" | "HEV"; issue?: string; date: string; time: string; notes?: string; status: BookingStatus;
}
export interface OrderItem { partId: string; name: string; qty: number; price: number; source: PartSource; sellerId?: string; sellerName?: string }
export type Fulfilment = "pending" | "ready" | "handed_over";
/** What one seller earns from one order. The customer pays the company; the company pays the seller out later. */
export interface Split {
  sellerId: string; sellerName: string; gross: number; commissionPercent: number; commission: number; net: number;
  fulfilment: Fulfilment; payout: "unpaid" | "paid"; paidOutAt?: string;
  /** When the seller marked it handed over (starts the optional auto-confirm clock) */ handedOverAt?: string;
  /** The customer (or staff, or the auto-confirm timer) confirmed receipt: only now can the seller be paid */ confirmedAt?: string;
  confirmedBy?: "customer" | "staff" | "auto";
  /** The customer reported a problem instead of confirming (only when disputes are switched on) */ disputedAt?: string; disputeNote?: string;
}
export interface Order {
  _id: string; orderNo: string; items: OrderItem[]; customerName: string; phone: string;
  delivery: "pickup" | "delivery"; address?: string;
  payment: PaymentMethod; /** MoMo/Airtel/BK transaction reference entered by the customer */ paymentProof?: string;
  /** RWF: shop parts */ subtotal: number; /** USD: China parts at full price */ chinaSubtotalUsd: number; /** USD: China deposit due now */ depositUsd: number;
  /** RWF */ deliveryFee: number; /** RWF due now (shop parts + delivery) */ total: number; status: OrderStatus;
  /** Set when staff confirm the payment */ paidAt?: string; confirmedBy?: string;
  /** One entry per marketplace seller in the order */ splits?: Split[];
}
export type OrderStatus = "pending" | "paid" | "done" | "cancelled";
/** Public view of an order (no personal data). */
export interface OrderTrack { orderNo: string; status: OrderStatus; /** RWF due now */ total: number; /** USD deposit due now (China parts) */ depositUsd: number; delivery: "pickup" | "delivery"; payment: PaymentMethod;
  /** The seller handed something over and the customer can now confirm */ canConfirm?: boolean; canReportProblem?: boolean; problemReported?: boolean; confirmed?: boolean }

/** One order in a signed-in customer's account. */
export interface MyOrder extends OrderTrack {
  _id: string; createdAt?: string; items: { name: string; qty: number; price: number; source: "shop" | "china" }[]; paymentProof?: string;
}
export interface MyBooking { carId: string; make?: string; model?: string; year?: number; service: string; status: BookingStatus; valid: boolean; position: number | null }
/** Business settings and where customers send payments / pick up parts (set in server/.env). */
export interface ShopConfig {
  chinaDepositPercent: number; deliveryFee: number;
  momoNumber: string; momoName: string; airtelNumber: string; airtelName: string;
  bkAccountName: string; bkAccountNumber: string;
  /** RWF per 1 USD for China deposits; 0 = not set (the company confirms the RWF amount) */ usdRwfRate: number;
  pickupAddress: string;
}
export interface ChinaRequest {
  _id: string; requestNo: string; partNo?: string; photoUrl?: string; vehicle: string; notes?: string;
  phone: string; /** USD */ quote?: number; /** USD */ deposit?: number; status: ChinaStatus;
}
/** Public view of a China request (no phone number). */
export interface ChinaTrack {
  requestNo: string; status: ChinaStatus; partNo?: string; vehicle?: string; /** USD */ quote?: number; /** USD */ deposit?: number;
}

/** Public view of a car in the garage waiting list (no personal data). */
export interface QueueItem {
  carId: string; make?: string; model?: string; year?: number;
  service: string; status: BookingStatus; position: number | null;
  /** false once the car is repaired (done) or the booking is cancelled */
  valid?: boolean;
}

export type SellerStatus = "pending" | "approved" | "suspended";
export interface Seller {
  _id: string; uid: string; email: string; businessName: string; phone: string;
  status: SellerStatus; /** Overrides the default commission when set */ commissionPercent?: number; createdAt?: string;
  /** Where the company sends this seller's money */ payoutMethod?: "mtn_momo" | "airtel_money"; payoutNumber?: string;
}
/** What the company owes one seller for orders that are paid and handed over. */
export interface PayoutSummary {
  sellerId: string; businessName: string; phone: string; orders: number; owed: number; paid: number;
  /** Where to send the money */ payoutMethod?: "mtn_momo" | "airtel_money"; payoutNumber?: string;
}
