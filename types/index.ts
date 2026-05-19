export type UserRole = "client" | "business_owner";
export type BusinessCategory = "salon" | "barbershop" | "tattoo" | "spa" | "nail_salon" | "other";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
export type PaymentStatus = "pending" | "paid" | "refunded" | "failed";
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  category: BusinessCategory;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  cover_image_url: string | null;
  logo_url: string | null;
  is_active: boolean;
  requires_deposit: boolean;
  deposit_percentage: number;
  average_rating: number | null;
  total_reviews: number;
  created_at: string;
  updated_at: string;
}

export interface BusinessHours {
  id: string;
  business_id: string;
  day_of_week: DayOfWeek;
  open_time: string; // HH:MM
  close_time: string; // HH:MM
  is_closed: boolean;
}

export interface Staff {
  id: string;
  business_id: string;
  user_id: string | null;
  name: string;
  title: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // relations
  user?: User;
  working_hours?: WorkingHours[];
  staff_services?: StaffService[];
  average_rating?: number | null;
  total_reviews?: number;
}

export interface WorkingHours {
  id: string;
  staff_id: string;
  day_of_week: DayOfWeek;
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  is_day_off: boolean;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  price: number; // in cents
  duration: number; // in minutes
  category: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StaffService {
  id: string;
  staff_id: string;
  service_id: string;
  service?: Service;
  staff?: Staff;
}

export interface Booking {
  id: string;
  business_id: string;
  client_id: string;
  staff_id: string;
  service_id: string;
  start_time: string; // ISO datetime
  end_time: string; // ISO datetime
  status: BookingStatus;
  notes: string | null;
  client_name: string;
  client_email: string;
  client_phone: string | null;
  price: number; // in cents
  deposit_amount: number; // in cents
  created_at: string;
  updated_at: string;
  // relations
  business?: Business;
  client?: User;
  staff?: Staff;
  service?: Service;
  payment?: Payment;
}

export interface Payment {
  id: string;
  booking_id: string;
  stripe_payment_intent_id: string | null;
  stripe_checkout_session_id: string | null;
  amount: number; // in cents
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  business_id: string;
  client_id: string;
  staff_id: string | null;
  rating: number; // 1-5
  comment: string | null;
  created_at: string;
  updated_at: string;
  // relations
  client?: User;
  staff?: Staff;
  booking?: Booking;
}

export interface TimeSlot {
  start: string; // HH:MM
  end: string; // HH:MM
  available: boolean;
}

export interface BookingFormData {
  businessId: string;
  serviceId: string;
  staffId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  notes?: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
}
