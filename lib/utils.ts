import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, addMinutes, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import type { WorkingHours, Booking, TimeSlot } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "EEEE, MMMM d, yyyy");
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return format(date, "h:mm a");
}

export function formatDateTime(datetime: string | Date): string {
  const d = typeof datetime === "string" ? parseISO(datetime) : datetime;
  return format(d, "MMM d, yyyy 'at' h:mm a");
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function generateTimeSlots(
  startTime: string,
  endTime: string,
  durationMinutes: number
): string[] {
  const slots: string[] = [];
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);

  const start = startH * 60 + startM;
  const end = endH * 60 + endM;

  for (let t = start; t + durationMinutes <= end; t += durationMinutes) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }

  return slots;
}

export function getAvailableTimeSlots(
  workingHours: WorkingHours | null,
  existingBookings: Booking[],
  serviceDuration: number,
  date: string
): TimeSlot[] {
  if (!workingHours || workingHours.is_day_off) return [];

  const allSlots = generateTimeSlots(
    workingHours.start_time,
    workingHours.end_time,
    serviceDuration
  );

  return allSlots.map((slot) => {
    const [h, m] = slot.split(":").map(Number);
    const slotStart = new Date(date);
    slotStart.setHours(h, m, 0, 0);
    const slotEnd = addMinutes(slotStart, serviceDuration);

    const isBooked = existingBookings.some((booking) => {
      if (booking.status === "cancelled" || booking.status === "no_show") return false;
      const bookingStart = parseISO(booking.start_time);
      const bookingEnd = parseISO(booking.end_time);
      return (
        (slotStart >= bookingStart && slotStart < bookingEnd) ||
        (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
        (slotStart <= bookingStart && slotEnd >= bookingEnd)
      );
    });

    const isPast = slotStart <= new Date();

    return {
      start: slot,
      end: format(slotEnd, "HH:mm"),
      available: !isBooked && !isPast,
    };
  });
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    salon: "Hair Salon",
    barbershop: "Barbershop",
    tattoo: "Tattoo Studio",
    spa: "Spa",
    nail_salon: "Nail Salon",
    other: "Other",
  };
  return labels[category] || category;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
