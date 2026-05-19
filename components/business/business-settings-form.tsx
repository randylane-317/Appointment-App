"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Card, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { generateSlug } from "@/lib/utils";
import type { Business } from "@/types";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  category: z.enum(["salon", "barbershop", "tattoo", "spa", "nail_salon", "other"]),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  instagram: z.string().optional(),
  requires_deposit: z.boolean(),
  deposit_percentage: z.number().min(0).max(100),
});

type FormData = z.infer<typeof schema>;

const categoryOptions = [
  { value: "salon", label: "Hair Salon" },
  { value: "barbershop", label: "Barbershop" },
  { value: "tattoo", label: "Tattoo Studio" },
  { value: "spa", label: "Spa" },
  { value: "nail_salon", label: "Nail Salon" },
  { value: "other", label: "Other" },
];

export function BusinessSettingsForm({
  ownerId,
  business,
}: {
  ownerId: string;
  business: Business | null;
}) {
  const supabase = createClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: business?.name || "",
      description: business?.description || "",
      category: (business?.category as any) || "salon",
      address: business?.address || "",
      city: business?.city || "",
      state: business?.state || "",
      zip: business?.zip || "",
      phone: business?.phone || "",
      email: business?.email || "",
      website: business?.website || "",
      instagram: business?.instagram || "",
      requires_deposit: business?.requires_deposit ?? false,
      deposit_percentage: business?.deposit_percentage ?? 20,
    },
  });

  const requiresDeposit = watch("requires_deposit");

  const onSubmit = async (data: FormData) => {
    const payload = {
      owner_id: ownerId,
      name: data.name,
      slug: generateSlug(data.name),
      description: data.description || null,
      category: data.category,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      zip: data.zip || null,
      phone: data.phone || null,
      email: data.email || null,
      website: data.website || null,
      instagram: data.instagram || null,
      requires_deposit: data.requires_deposit,
      deposit_percentage: data.deposit_percentage,
    };

    if (business) {
      const { error } = await supabase.from("businesses").update(payload).eq("id", business.id);
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("businesses").insert(payload);
      if (error) { toast.error(error.message); return; }
    }

    toast.success("Business profile saved!");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardTitle className="mb-4">Business Information</CardTitle>
        <div className="space-y-4">
          <Input label="Business name" required placeholder="My Salon" error={errors.name?.message} {...register("name")} />
          <Select label="Category" required options={categoryOptions} {...register("category")} />
          <Textarea label="Description" placeholder="Tell clients about your business, specialties, and what makes you unique…" rows={4} {...register("description")} />
        </div>
      </Card>

      <Card>
        <CardTitle className="mb-4">Location & Contact</CardTitle>
        <div className="space-y-4">
          <Input label="Street address" placeholder="123 Main St" {...register("address")} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" placeholder="New York" {...register("city")} />
            <Input label="State" placeholder="NY" {...register("state")} />
          </div>
          <Input label="ZIP code" placeholder="10001" {...register("zip")} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" placeholder="+1 (555) 000-0000" {...register("phone")} />
            <Input label="Email" type="email" placeholder="hello@salon.com" error={errors.email?.message} {...register("email")} />
          </div>
          <Input label="Website" type="url" placeholder="https://mysalon.com" error={errors.website?.message} {...register("website")} />
          <Input label="Instagram handle" placeholder="@mysalon (without @)" {...register("instagram")} />
        </div>
      </Card>

      <Card>
        <CardTitle className="mb-4">Payment Policy</CardTitle>
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="rounded"
              {...register("requires_deposit")}
            />
            <div>
              <p className="text-sm font-medium text-gray-900">Require deposit at booking</p>
              <p className="text-xs text-gray-500">Clients will pay a deposit via Stripe when booking</p>
            </div>
          </label>
          {requiresDeposit && (
            <Input
              label="Deposit percentage"
              type="number"
              min="1"
              max="100"
              hint="Percentage of service price collected at booking"
              {...register("deposit_percentage", { valueAsNumber: true })}
            />
          )}
        </div>
      </Card>

      <Button type="submit" loading={isSubmitting} size="lg">
        {business ? "Save changes" : "Create business profile"}
      </Button>
    </form>
  );
}
