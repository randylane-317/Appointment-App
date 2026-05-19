"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { ChevronLeft, ChevronRight, Check, Clock, DollarSign, User, Calendar } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { formatPrice, formatDuration, getAvailableTimeSlots, formatTime, cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { Business, Service, Staff, Booking, WorkingHours, TimeSlot } from "@/types";

const STEPS = ["Service", "Staff", "Date & Time", "Confirm"];

interface BookingWizardProps {
  business: Business;
  services: Service[];
  staff: Staff[];
  preselectedServiceId?: string;
  preselectedStaffId?: string;
}

export function BookingWizard({
  business,
  services,
  staff,
  preselectedServiceId,
  preselectedStaffId,
}: BookingWizardProps) {
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(
    preselectedServiceId ? services.find((s) => s.id === preselectedServiceId) || null : null
  );
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(
    preselectedStaffId ? staff.find((s) => s.id === preselectedStaffId) || null : null
  );
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  // Check auth
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
  }, [supabase]);

  // Auto-advance if preselected
  useEffect(() => {
    if (preselectedServiceId && selectedService) setStep(1);
    if (preselectedStaffId && selectedStaff && selectedService) setStep(2);
  }, []);

  // Load time slots when date/staff/service changes
  const loadTimeSlots = useCallback(async () => {
    if (!selectedDate || !selectedStaff || !selectedService) return;
    setLoadingSlots(true);

    const dayOfWeek = new Date(selectedDate).getDay();
    const workingHoursForDay = (selectedStaff.working_hours || []).find(
      (wh: WorkingHours) => wh.day_of_week === dayOfWeek
    );

    const { data: bookings } = await supabase
      .from("bookings")
      .select("start_time, end_time, status")
      .eq("staff_id", selectedStaff.id)
      .gte("start_time", `${selectedDate}T00:00:00`)
      .lte("start_time", `${selectedDate}T23:59:59`)
      .not("status", "in", '("cancelled","no_show")');

    const slots = getAvailableTimeSlots(
      workingHoursForDay || null,
      (bookings || []) as Booking[],
      selectedService.duration,
      selectedDate
    );

    setTimeSlots(slots);
    setLoadingSlots(false);
  }, [selectedDate, selectedStaff, selectedService, supabase]);

  useEffect(() => {
    loadTimeSlots();
  }, [loadTimeSlots]);

  // Available staff for selected service
  const availableStaff = selectedService
    ? staff.filter((s) =>
        (s.staff_services || []).some((ss: any) => ss.service_id === selectedService.id)
      )
    : staff;

  const canProceed = () => {
    if (step === 0) return !!selectedService;
    if (step === 1) return !!selectedStaff;
    if (step === 2) return !!selectedDate && !!selectedTime;
    return true;
  };

  const handleNext = () => {
    if (step === 2 && !user) {
      router.push(`/login?redirect=/booking/${business.id}`);
      return;
    }
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedStaff || !selectedDate || !selectedTime || !user) return;
    setSubmitting(true);

    try {
      const { data: profile } = await supabase
        .from("users")
        .select("full_name, email, phone")
        .eq("id", user.id)
        .single();

      const startDateTime = new Date(`${selectedDate}T${selectedTime}:00`);
      const endDateTime = new Date(startDateTime.getTime() + selectedService.duration * 60000);

      const depositAmount = business.requires_deposit
        ? Math.round(selectedService.price * (business.deposit_percentage / 100))
        : 0;

      const { data: booking, error } = await supabase.from("bookings").insert({
        business_id: business.id,
        client_id: user.id,
        staff_id: selectedStaff.id,
        service_id: selectedService.id,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        status: "pending",
        notes: notes || null,
        client_name: profile?.full_name || user.email,
        client_email: profile?.email || user.email,
        client_phone: profile?.phone || null,
        price: selectedService.price,
        deposit_amount: depositAmount,
      }).select().single();

      if (error) throw error;

      if (business.requires_deposit && depositAmount > 0) {
        // Redirect to Stripe checkout
        const res = await fetch("/api/stripe/create-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId: booking.id }),
        });
        const { url } = await res.json();
        if (url) {
          window.location.href = url;
          return;
        }
      }

      toast.success("Booking confirmed! Check your email for details.");
      router.push(`/bookings/${booking.id}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  // Generate next 30 days
  const today = startOfDay(new Date());
  const dateOptions = Array.from({ length: 30 }, (_, i) => addDays(today, i));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          {step > 0 && (
            <button onClick={() => setStep((s) => s - 1)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
              <ChevronLeft className="size-4" />
            </button>
          )}
          <h1 className="text-xl font-bold text-gray-900">
            Book at {business.name}
          </h1>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mt-3">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={cn(
                "flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                i < step ? "bg-brand-600 text-white" :
                i === step ? "border-2 border-brand-600 text-brand-600" :
                "border-2 border-gray-200 text-gray-400"
              )}>
                {i < step ? <Check className="size-3" /> : i + 1}
              </div>
              <span className={cn("text-xs hidden sm:block", i === step ? "font-medium text-gray-900" : "text-gray-400")}>{label}</span>
              {i < STEPS.length - 1 && <ChevronRight className="size-3.5 text-gray-300" />}
            </div>
          ))}
        </div>
      </div>

      {/* Step 0: Service */}
      {step === 0 && (
        <div className="space-y-3 animate-fade-in">
          <h2 className="font-semibold text-gray-900">Choose a service</h2>
          {services.map((service) => (
            <button
              key={service.id}
              onClick={() => setSelectedService(service)}
              className={cn(
                "w-full text-left rounded-2xl border p-4 transition-all",
                selectedService?.id === service.id
                  ? "border-brand-500 bg-brand-50"
                  : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-card"
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{service.name}</p>
                    {selectedService?.id === service.id && (
                      <Check className="size-4 text-brand-600 shrink-0" />
                    )}
                  </div>
                  {service.description && (
                    <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{service.description}</p>
                  )}
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Clock className="size-3" />{formatDuration(service.duration)}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-gray-900">{formatPrice(service.price)}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 1: Staff */}
      {step === 1 && (
        <div className="space-y-3 animate-fade-in">
          <h2 className="font-semibold text-gray-900">Choose a staff member</h2>

          {/* Any available option */}
          <button
            onClick={() => setSelectedStaff(availableStaff[0] || null)}
            className={cn(
              "w-full text-left rounded-2xl border p-4 transition-all",
              !selectedStaff || (selectedStaff && !staff.find(s => s.id === selectedStaff.id && selectedStaff === availableStaff[0]))
                ? "border-gray-100 bg-white hover:border-gray-200"
                : "border-brand-500 bg-brand-50"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold text-sm">
                ✨
              </div>
              <div>
                <p className="font-medium text-gray-900">Any available</p>
                <p className="text-sm text-gray-500">First available staff member</p>
              </div>
            </div>
          </button>

          {availableStaff.map((member) => (
            <button
              key={member.id}
              onClick={() => setSelectedStaff(member)}
              className={cn(
                "w-full text-left rounded-2xl border p-4 transition-all",
                selectedStaff?.id === member.id
                  ? "border-brand-500 bg-brand-50"
                  : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-card"
              )}
            >
              <div className="flex items-center gap-3">
                <Avatar src={member.avatar_url} name={member.name} size="md" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{member.name}</p>
                    {selectedStaff?.id === member.id && <Check className="size-4 text-brand-600" />}
                  </div>
                  {member.title && <p className="text-sm text-gray-500">{member.title}</p>}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 2: Date & Time */}
      {step === 2 && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <h2 className="font-semibold text-gray-900 mb-3">Pick a date</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {dateOptions.map((date) => {
                const dateStr = format(date, "yyyy-MM-dd");
                const isSelected = selectedDate === dateStr;
                return (
                  <button
                    key={dateStr}
                    onClick={() => { setSelectedDate(dateStr); setSelectedTime(""); }}
                    className={cn(
                      "flex shrink-0 flex-col items-center rounded-xl border px-4 py-3 transition-all",
                      isSelected
                        ? "border-brand-500 bg-brand-600 text-white"
                        : "border-gray-200 bg-white hover:border-brand-300"
                    )}
                  >
                    <span className={cn("text-xs font-medium", isSelected ? "text-brand-100" : "text-gray-500")}>
                      {format(date, "EEE")}
                    </span>
                    <span className="text-lg font-bold">{format(date, "d")}</span>
                    <span className={cn("text-xs", isSelected ? "text-brand-100" : "text-gray-400")}>
                      {format(date, "MMM")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDate && (
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">Available times</h2>
              {loadingSlots ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-10 animate-pulse rounded-xl bg-gray-100" />
                  ))}
                </div>
              ) : timeSlots.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">No available slots on this day.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.start}
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.start)}
                      className={cn(
                        "rounded-xl border py-2.5 text-sm font-medium transition-all",
                        !slot.available && "cursor-not-allowed opacity-40 bg-gray-50 text-gray-400 border-gray-100",
                        slot.available && selectedTime === slot.start && "border-brand-500 bg-brand-600 text-white",
                        slot.available && selectedTime !== slot.start && "border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50 text-gray-700"
                      )}
                    >
                      {formatTime(slot.start)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <Textarea
              label="Notes (optional)"
              placeholder="Any special requests or notes for the stylist…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && selectedService && selectedStaff && selectedDate && selectedTime && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="font-semibold text-gray-900">Confirm your booking</h2>

          <Card className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="flex size-10 items-center justify-center rounded-xl bg-brand-100">
                <Calendar className="size-5 text-brand-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{business.name}</p>
                <p className="text-sm text-gray-500">{business.city}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Service</span>
                <span className="text-sm font-medium text-gray-900">{selectedService.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Duration</span>
                <span className="text-sm font-medium text-gray-900">{formatDuration(selectedService.duration)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Staff</span>
                <div className="flex items-center gap-2">
                  <Avatar src={selectedStaff.avatar_url} name={selectedStaff.name} size="xs" />
                  <span className="text-sm font-medium text-gray-900">{selectedStaff.name}</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Date & time</span>
                <span className="text-sm font-medium text-gray-900">
                  {format(new Date(selectedDate), "EEE, MMM d")} at {formatTime(selectedTime)}
                </span>
              </div>
              {notes && (
                <div className="flex justify-between gap-4">
                  <span className="text-sm text-gray-500 shrink-0">Notes</span>
                  <span className="text-sm text-gray-700 text-right">{notes}</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total</span>
                <span className="font-semibold text-gray-900">{formatPrice(selectedService.price)}</span>
              </div>
              {business.requires_deposit && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Deposit due now ({business.deposit_percentage}%)</span>
                  <span className="font-semibold text-brand-600">
                    {formatPrice(Math.round(selectedService.price * business.deposit_percentage / 100))}
                  </span>
                </div>
              )}
              {!business.requires_deposit && (
                <div className="flex items-center gap-1.5 text-xs text-green-600">
                  <Check className="size-3" />
                  No deposit required
                </div>
              )}
            </div>
          </Card>

          {!user && (
            <Card padding="sm" className="bg-brand-50 border-brand-200">
              <p className="text-sm text-brand-800">
                You&apos;ll need to sign in before confirming your booking.
              </p>
            </Card>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3">
        {step < 3 ? (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            fullWidth
            size="lg"
          >
            Continue
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            loading={submitting}
            fullWidth
            size="lg"
            disabled={!user}
          >
            {business.requires_deposit ? `Pay deposit & confirm` : "Confirm booking"}
          </Button>
        )}
      </div>
    </div>
  );
}
