"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Scissors, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const signupSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  role: z.enum(["client", "business_owner"]),
});

type SignupData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>("client");
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: "client" },
  });

  const selectRole = (role: UserRole) => {
    setSelectedRole(role);
    setValue("role", role);
  };

  const onSubmit = async (data: SignupData) => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          role: data.role,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Account created! Please check your email to verify.");
    router.push("/verify-email");
  };

  return (
    <Card className="animate-slide-up">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
        <p className="mt-1 text-sm text-gray-500">Join Appointly and get started today</p>
      </div>

      {/* Role Selector */}
      <div className="mb-5">
        <p className="mb-2.5 text-sm font-medium text-gray-700">I want to…</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => selectRole("client")}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all",
              selectedRole === "client"
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <User className="size-6" />
            <div>
              <p className="text-sm font-semibold">Book services</p>
              <p className="text-xs text-gray-500">Find & book appointments</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => selectRole("business_owner")}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all",
              selectedRole === "business_owner"
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <Scissors className="size-6" />
            <div>
              <p className="text-sm font-semibold">Grow my business</p>
              <p className="text-xs text-gray-500">Manage bookings & staff</p>
            </div>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input type="hidden" {...register("role")} />
        <Input
          label="Full name"
          placeholder="Alex Johnson"
          error={errors.full_name?.message}
          {...register("full_name")}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••"
          hint="Min 8 chars, one uppercase, one number"
          error={errors.password?.message}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
          {...register("password")}
        />

        <Button type="submit" fullWidth loading={loading}>
          {selectedRole === "business_owner" ? "Create business account" : "Create account"}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-gray-400">
        By signing up, you agree to our{" "}
        <Link href="/terms" className="text-brand-600 hover:underline">Terms</Link> and{" "}
        <Link href="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link>.
      </p>

      <p className="mt-4 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
