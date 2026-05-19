"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Clock, DollarSign, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Modal, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, formatDuration } from "@/lib/utils";
import type { Service } from "@/types";

const serviceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  price: z.number().min(0, "Price must be positive"),
  duration: z.number().min(5, "Duration must be at least 5 minutes"),
  category: z.string().optional(),
});

type ServiceFormData = z.infer<typeof serviceSchema>;

export function ServicesManager({
  businessId,
  services: initialServices,
}: {
  businessId: string;
  services: Service[];
}) {
  const [services, setServices] = useState(initialServices);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const supabase = createClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormData>({ resolver: zodResolver(serviceSchema) });

  const openCreate = () => {
    setEditingService(null);
    reset({ name: "", description: "", price: 0, duration: 30, category: "" });
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingService(service);
    reset({
      name: service.name,
      description: service.description || "",
      price: service.price / 100,
      duration: service.duration,
      category: service.category || "",
    });
    setModalOpen(true);
  };

  const onSubmit = async (data: ServiceFormData) => {
    const payload = {
      business_id: businessId,
      name: data.name,
      description: data.description || null,
      price: Math.round(data.price * 100),
      duration: data.duration,
      category: data.category || null,
    };

    if (editingService) {
      const { data: updated, error } = await supabase
        .from("services")
        .update(payload)
        .eq("id", editingService.id)
        .select()
        .single();
      if (error) { toast.error(error.message); return; }
      setServices((s) => s.map((sv) => (sv.id === editingService.id ? updated as Service : sv)));
      toast.success("Service updated");
    } else {
      const { data: created, error } = await supabase
        .from("services")
        .insert(payload)
        .select()
        .single();
      if (error) { toast.error(error.message); return; }
      setServices((s) => [...s, created as Service]);
      toast.success("Service created");
    }

    setModalOpen(false);
    router.refresh();
  };

  const deleteService = async (id: string) => {
    setDeleting(id);
    const { error } = await supabase.from("services").delete().eq("id", id);
    setDeleting(null);
    if (error) { toast.error(error.message); return; }
    setServices((s) => s.filter((sv) => sv.id !== id));
    toast.success("Service deleted");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add service
        </Button>
      </div>

      {services.length === 0 && (
        <Card className="text-center py-10">
          <Scissors className="size-8 mx-auto mb-3 text-gray-300" />
          <p className="font-semibold text-gray-900">No services yet</p>
          <p className="text-sm text-gray-500 mt-1">Add your first service to start accepting bookings.</p>
          <Button onClick={openCreate} className="mt-4">Add service</Button>
        </Card>
      )}

      <div className="space-y-3">
        {services.map((service) => (
          <Card key={service.id} className="flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-gray-900">{service.name}</p>
                {service.category && <Badge variant="outline" size="sm">{service.category}</Badge>}
                {!service.is_active && <Badge variant="warning" size="sm">Inactive</Badge>}
              </div>
              {service.description && (
                <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{service.description}</p>
              )}
              <div className="mt-1.5 flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Clock className="size-3" />{formatDuration(service.duration)}</span>
                <span className="flex items-center gap-1"><DollarSign className="size-3" />{formatPrice(service.price)}</span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="ghost" onClick={() => openEdit(service)}>
                <Pencil className="size-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                loading={deleting === service.id}
                onClick={() => deleteService(service.id)}
                className="text-red-500 hover:bg-red-50"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onOpenChange={setModalOpen}>
        <ModalContent
          title={editingService ? "Edit service" : "Add service"}
          description="Configure this service's details, price, and duration."
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <Input label="Service name" placeholder="e.g. Haircut & Style" error={errors.name?.message} required {...register("name")} />
            <Textarea label="Description" placeholder="What's included in this service…" {...register("description")} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Price (USD)" type="number" step="0.01" min="0" placeholder="45.00" error={errors.price?.message} required {...register("price", { valueAsNumber: true })} />
              <Input label="Duration (mins)" type="number" min="5" step="5" placeholder="45" error={errors.duration?.message} required {...register("duration", { valueAsNumber: true })} />
            </div>
            <Input label="Category" placeholder="e.g. Hair, Color, Nails" {...register("category")} />
            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
              <Button type="submit" loading={isSubmitting} fullWidth>
                {editingService ? "Save changes" : "Add service"}
              </Button>
            </div>
          </form>
        </ModalContent>
      </Modal>
    </div>
  );
}
