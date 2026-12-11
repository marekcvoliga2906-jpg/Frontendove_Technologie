export interface ApartmentContact {
  name: string;
  email: string;
  phone: string;
}

export interface Apartment {
  id: number;
  code: string;
  slug: string;
  title: string;
  location: string;
  description: string;
  pricePerNight: number;
  minGuests: number;
  maxGuests: number;
  amenities: string[];
  images: string[];
  contact?: ApartmentContact;
}

export interface ApartmentFilters {
  query: string;
  guests: number | null;
  maxPrice: number | null;
  amenities: string[];
}

export type BookingStatus = 'confirmed' | 'cancelled' | string;

export interface Booking {
  id: number;
  apartmentId: number;
  apartmentCode?: string;
  apartmentSlug?: string;
  apartmentTitle: string;
  apartmentLocation: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt?: string;
}

export interface NewBookingPayload {
  apartmentId: number;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export interface BookingMutationResult {
  ok: boolean;
  booking?: Booking;
  error?: string;
}