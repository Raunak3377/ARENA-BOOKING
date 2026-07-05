export interface Sport {
  id: string;
  name: string;
  price: number; // Price per hour (e.g. 1200)
  duration: number; // in minutes (typically 60)
  image: string; // URL of image
}

export interface Booking {
  id: string;
  customer_name: string;
  phone: string;
  email: string;
  sport: string; // Sport name or ID
  date: string; // YYYY-MM-DD
  slot: string; // "06:00", "07:00", etc.
  amount: number;
  payment_status: 'Pending' | 'Success' | 'Refunded';
  booking_status: 'Confirmed' | 'Cancelled' | 'Pending';
  created_at: string; // ISO String
  special_request?: string;
}

export interface BlockedSlot {
  id: string; // sportId + "_" + date + "_" + slot
  sportId: string;
  date: string; // YYYY-MM-DD
  slot: string; // "06:00", "07:00", etc.
  reason?: string;
}
