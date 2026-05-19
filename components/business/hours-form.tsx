"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { DAY_NAMES } from "@/lib/utils";
import type { BusinessHours } from "@/types";

const DEFAULT_HOURS = DAY_NAMES.map((_, day) => ({
  day_of_week: day as 0 | 1 | 2 | 3 | 4 | 5 | 6,
  open_time: "09:00",
  close_time: "17:00",
  is_closed: day === 0 || day === 6,
}));

export function HoursForm({
  businessId,
  initialHours,
}: {
  businessId: string;
  initialHours: BusinessHours[];
}) {
  const [hours, setHours] = useState(() =>
    DAY_NAMES.map((_, day) => {
      const existing = initialHours.find((h) => h.day_of_week === day);
      return existing
        ? { day_of_week: day, open_time: existing.open_time, close_time: existing.close_time, is_closed: existing.is_closed }
        : DEFAULT_HOURS[day];
    })
  );
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  const update = (dayIndex: number, field: string, value: string | boolean) => {
    setHours((prev) =>
      prev.map((h, i) => (i === dayIndex ? { ...h, [field]: value } : h))
    );
  };

  const save = async () => {
    setSaving(true);
    for (const h of hours) {
      await supabase.from("business_hours").upsert(
        { business_id: businessId, ...h },
        { onConflict: "business_id,day_of_week" }
      );
    }
    setSaving(false);
    toast.success("Hours saved");
  };

  return (
    <Card>
      <CardTitle className="mb-4">Business Hours</CardTitle>
      <div className="space-y-3">
        {hours.map((h, i) => (
          <div key={i} className="flex items-center gap-3">
            <label className="flex items-center gap-2 w-28 shrink-0">
              <input
                type="checkbox"
                checked={!h.is_closed}
                onChange={(e) => update(i, "is_closed", !e.target.checked)}
                className="rounded"
              />
              <span className="text-sm font-medium text-gray-700">{DAY_NAMES[i]}</span>
            </label>
            {!h.is_closed ? (
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={h.open_time}
                  onChange={(e) => update(i, "open_time", e.target.value)}
                  className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-sm text-gray-400">–</span>
                <input
                  type="time"
                  value={h.close_time}
                  onChange={(e) => update(i, "close_time", e.target.value)}
                  className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            ) : (
              <span className="text-sm text-gray-400">Closed</span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-5">
        <Button onClick={save} loading={saving}>Save hours</Button>
      </div>
    </Card>
  );
}
