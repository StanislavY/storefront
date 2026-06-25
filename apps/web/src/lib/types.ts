export type CellCard = {
  cell_id: string;
  postamat_id: string;
  good: {
    id: string;
    name: string;
    description_markdown: string;
    price: number;
    images: string[];
  };
  available: boolean;
  policy_url: string;
};

export type CreatePurchaseData = {
  order_ref: string;
  reserved_till: string;
  checkout_session_id: string;
  payment_url: string;
  public_status_url: string;
  recovery_email_hint: string;
  buyer_session_token: string;
  status: string;
};

export type PublicPurchaseData = {
  order_ref: string;
  status_token?: string | null;
  purchase_status: string;
  checkout_session_id: string;
  title: string;
  message: string;
  next_action: string;
  poll_after_sec?: number | null;
  good: {
    name: string;
    price_minor: number;
    currency_code: string;
  };
  locker: {
    locker_ref: string;
    cell_id: string;
  };
  buyer: {
    email_hint: string;
    has_phone: boolean;
  };
  pickup: {
    has_pickup_right: boolean;
    pickup_state?: string | null;
    pickup_code?: string | null;
    qr_payload?: string | null;
    pickup_expires_at?: string | null;
  };
};

export type CheckoutPublicData = PublicPurchaseData & {
  checkout_ready: boolean;
};

export type BuyerDashboardData = {
  active_purchases: PublicPurchaseData[];
  archived_purchases: PublicPurchaseData[];
  total_purchases: number;
};

export type RecoveryLinkData = {
  accepted: boolean;
  email_hint: string;
};

export type RecoveryConsumeData = {
  buyer_session_token: string;
  expires_at: string;
};

export type StorefrontEnvelope<T> = {
  success: true;
  data: T;
  meta: {
    request_id: string;
    timestamp: string;
  };
};

export type StorefrontApiError = {
  success: false;
  error: {
    code: string;
    title: string;
    message: string;
    next_action: string;
    severity?: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    request_id?: string;
    timestamp?: string;
  };
};
