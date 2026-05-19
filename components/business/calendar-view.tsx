"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BookingStatusBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatTime, formatPrice, cn } from "@/lib/utils";
import type { Staff } from "@/types";

interface CalendarViewProps {
  bookings: any[];
  staff: Pick<Staff, "id" | "name" | "avatar_url">[];
  businessId: string;
}

export function CalendarView({ bookings, staff }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [filterStaff, setFilterStaff] = useState<string | null>(null);

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const filteredBookings = filterStaff
    ? bookings.filter((b) => b.staff_id === filterStaff)
    : bookings;

  const bookingsOnDay = (day: Date) =>
    filteredBookings.filter((b) => isSameDay(parseISO(b.start_time), day));

  const selectedDayBookings = bookingsOnDay(selectedDay).sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Calendar */}
      <div className="lg:col-span-2">
        <Card padding="none">
          {/* Month navigation */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <button onClick={() => setCurrentMonth((m) => subMonths(m, 1))} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
              <ChevronLeft className="size-5" />
            </button>
            <h2 className="font-semibold text-gray-900">{format(currentMonth, "MMMM yyyy")}</h2>
            <button onClick={() => setCurrentMonth((m) => addMonths(m, 1))} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
              <ChevronRight className="size-5" />
            </button>
          </div>

          {/* Staff filter */}
          {staff.length > 1 && (
            <div className="flex gap-2 px-5 py-3 border-b border-gray-100 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => setFilterStaff(null)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-medium border transition-all",
                  !filterStaff ? "bg-brand-600 text-white border-brand-600" : "bg-white text-gray-600 border-gray-200"
                )}
              >
                All staff
              </button>
              {staff.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setFilterStaff(s.id)}
                  className={cn(
                    "shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all",
                    filterStaff === s.id ? "bg-brand-600 text-white border-brand-600" : "bg-white text-gray-600 border-gray-200"
                  )}
                >
                  <Avatar src={s.avatar_url} name={s.name} size="xs" />
                  {s.name}
                </button>
              ))}
            </div>
          )}

          {/* Day names */}
          <div className="grid grid-cols-7 border-b border-gray-100">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2 text-center text-xs font-medium text-gray-400">
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7">
            {/* Offset for first day */}
            {Array.from({ length: days[0].getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="border-b border-r border-gray-50 p-1 h-16" />
            ))}

            {days.map((day) => {
              const dayBookings = bookingsOnDay(day);
              const isSelected = isSameDay(day, selectedDay);
              const isToday = isSameDay(day, new Date());

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "relative border-b border-r border-gray-50 p-1.5 h-16 text-left transition-colors hover:bg-gray-50",
                    isSelected && "bg-brand-50",
                    !isSameMonth(day, currentMonth) && "opacity-30"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                      isToday && "bg-brand-600 text-white",
                      isSelected && !isToday && "bg-brand-100 text-brand-700"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {dayBookings.length > 0 && (
                    <div className="mt-0.5 space-y-0.5">
                      {dayBookings.slice(0, 2).map((b) => (
                        <div
                          key={b.id}
                          className="truncate rounded px-1 py-0.5 text-xs bg-brand-100 text-brand-700"
                        >
                          {formatTime(format(parseISO(b.start_time), "HH:mm"))} {b.client?.full_name || b.client_name}
                        </div>
                      ))}
                      {dayBookings.length > 2 && (
                        <p className="text-xs text-gray-400 pl-1">+{dayBookings.length - 2} more</p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Day bookings panel */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">
          {format(selectedDay, "EEEE, MMMM d")}
          <span className="ml-2 text-sm font-normal text-gray-400">
            {selectedDayBookings.length} booking{selectedDayBookings.length !== 1 ? "s" : ""}
          </span>
        </h3>

        {selectedDayBookings.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-gray-400 text-sm">No bookings this day</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {selectedDayBookings.map((booking) => (
              <Card key={booking.id} padding="sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {formatTime(format(parseISO(booking.start_time), "HH:mm"))}
                      </span>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <p className="text-sm text-gray-700 mt-0.5 font-medium">
                      {booking.client?.full_name || booking.client_name}
                    </p>
                    <p className="text-xs text-gray-500">{booking.service?.name}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                      <Avatar src={booking.staff?.avatar_url} name={booking.staff?.name} size="xs" />
                      <span>{booking.staff?.name}</span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 shrink-0">{formatPrice(booking.price)}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
