"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Modal, ModalContent } from "@/components/ui/modal";
import { Avatar } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { DAY_NAMES, cn } from "@/lib/utils";
import type { Staff, Service, WorkingHours } from "@/types";

const staffSchema = z.object({
  name: z.string().min(1, "Name is required"),
  title: z.string().optional(),
  bio: z.string().optional(),
});

type StaffFormData = z.infer<typeof staffSchema>;

const DEFAULT_HOURS = DAY_NAMES.map((_, day) => ({
  day_of_week: day,
  start_time: "09:00",
  end_time: "17:00",
  is_day_off: day === 0 || day === 6,
}));

export function StaffManager({
  businessId,
  staff: initialStaff,
  services,
}: {
  businessId: string;
  staff: Staff[];
  services: Pick<Service, "id" | "name">[];
}) {
  const [staff, setStaff] = useState(initialStaff);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [hours, setHours] = useState(DEFAULT_HOURS);
  const [assignedServices, setAssignedServices] = useState<string[]>([]);
  const supabase = createClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormData>({ resolver: zodResolver(staffSchema) });

  const openCreate = () => {
    setEditingStaff(null);
    reset({ name: "", title: "", bio: "" });
    setHours(DEFAULT_HOURS);
    setAssignedServices([]);
    setModalOpen(true);
  };

  const openEdit = (member: Staff) => {
    setEditingStaff(member);
    reset({ name: member.name, title: member.title || "", bio: member.bio || "" });
    const wh = (member.working_hours || []) as WorkingHours[];
    setHours(
      DAY_NAMES.map((_, day) => {
        const existing = wh.find((h) => h.day_of_week === day);
        return existing
          ? { day_of_week: day, start_time: existing.start_time, end_time: existing.end_time, is_day_off: existing.is_day_off }
          : { day_of_week: day, start_time: "09:00", end_time: "17:00", is_day_off: day === 0 || day === 6 };
      })
    );
    setAssignedServices((member.staff_services || []).map((ss: any) => ss.service_id));
    setModalOpen(true);
  };

  const toggleService = (serviceId: string) => {
    setAssignedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const updateHours = (dayIndex: number, field: string, value: string | boolean) => {
    setHours((prev) =>
      prev.map((h, i) => (i === dayIndex ? { ...h, [field]: value } : h))
    );
  };

  const onSubmit = async (data: StaffFormData) => {
    const payload = {
      business_id: businessId,
      name: data.name,
      title: data.title || null,
      bio: data.bio || null,
    };

    let staffId: string;

    if (editingStaff) {
      const { error } = await supabase.from("staff").update(payload).eq("id", editingStaff.id);
      if (error) { toast.error(error.message); return; }
      staffId = editingStaff.id;
    } else {
      const { data: created, error } = await supabase.from("staff").insert(payload).select().single();
      if (error) { toast.error(error.message); return; }
      staffId = created.id;
    }

    // Upsert working hours
    for (const h of hours) {
      await supabase.from("working_hours").upsert(
        { staff_id: staffId, ...h },
        { onConflict: "staff_id,day_of_week" }
      );
    }

    // Sync services
    await supabase.from("staff_services").delete().eq("staff_id", staffId);
    if (assignedServices.length) {
      await supabase.from("staff_services").insert(
        assignedServices.map((service_id) => ({ staff_id: staffId, service_id }))
      );
    }

    toast.success(editingStaff ? "Staff updated" : "Staff added");
    setModalOpen(false);
    router.refresh();
  };

  const deleteMember = async (id: string) => {
    const { error } = await supabase.from("staff").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    setStaff((s) => s.filter((m) => m.id !== id));
    toast.success("Staff member removed");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add staff member
        </Button>
      </div>

      {staff.length === 0 && (
        <Card className="text-center py-10">
          <div className="text-4xl mb-3">👥</div>
          <p className="font-semibold text-gray-900">No staff yet</p>
          <p className="text-sm text-gray-500 mt-1">Add yourself or your team to start booking.</p>
          <Button onClick={openCreate} className="mt-4">Add staff member</Button>
        </Card>
      )}

      <div className="space-y-3">
        {staff.map((member) => (
          <Card key={member.id} className="flex items-center gap-4">
            <Avatar src={member.avatar_url} name={member.name} size="md" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900">{member.name}</p>
              {member.title && <p className="text-sm text-gray-500">{member.title}</p>}
              <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                <Clock className="size-3" />
                <span>{(member.staff_services || []).length} services assigned</span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="ghost" onClick={() => openEdit(member)}>
                <Pencil className="size-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => deleteMember(member.id)} className="text-red-500 hover:bg-red-50">
                <Trash2 className="size-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onOpenChange={setModalOpen}>
        <ModalContent
          title={editingStaff ? "Edit staff member" : "Add staff member"}
          size="lg"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Name" placeholder="Alex Johnson" error={errors.name?.message} required {...register("name")} />
              <Input label="Title" placeholder="Senior Stylist" {...register("title")} />
            </div>
            <Textarea label="Bio" placeholder="Brief bio for clients…" rows={2} {...register("bio")} />

            {/* Services */}
            {services.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Assigned services</p>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleService(s.id)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium border transition-all",
                        assignedServices.includes(s.id)
                          ? "bg-brand-600 text-white border-brand-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-brand-300"
                      )}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Working hours */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Working hours</p>
              <div className="space-y-2">
                {hours.map((h, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <label className="flex items-center gap-2 w-24 shrink-0">
                      <input
                        type="checkbox"
                        checked={!h.is_day_off}
                        onChange={(e) => updateHours(i, "is_day_off", !e.target.checked)}
                        className="rounded"
                      />
                      <span className="text-sm text-gray-700">{DAY_NAMES[h.day_of_week].slice(0, 3)}</span>
                    </label>
                    {!h.is_day_off ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          value={h.start_time}
                          onChange={(e) => updateHours(i, "start_time", e.target.value)}
                          className="rounded-lg border border-gray-200 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                        <span className="text-gray-400 text-sm">–</span>
                        <input
                          type="time"
                          value={h.end_time}
                          onChange={(e) => updateHours(i, "end_time", e.target.value)}
                          className="rounded-lg border border-gray-200 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Day off</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
              <Button type="submit" loading={isSubmitting} fullWidth>
                {editingStaff ? "Save changes" : "Add staff member"}
              </Button>
            </div>
          </form>
        </ModalContent>
      </Modal>
    </div>
  );
}
