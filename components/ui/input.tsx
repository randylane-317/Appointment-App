"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const labelClass = "text-sm font-medium text-[#5a4a3a]";
const inputBase = [
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1C1410]",
  "placeholder:text-[#b8a898]",
  "transition-colors",
  "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500",
  "disabled:cursor-not-allowed disabled:bg-[#f8f5f0] disabled:text-[#9a8a7a]",
].join(" ");

const borderNormal = "border-[rgba(28,20,16,0.12)] hover:border-[rgba(28,20,16,0.22)]";
const borderError = "border-red-300 focus:ring-red-500 focus:border-red-500";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={labelClass}
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {label}
            {props.required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#b8a898]">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={cn(
              inputBase,
              error ? borderError : borderNormal,
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              className
            )}
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#b8a898]">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        {hint && !error && <p className="text-xs text-[#9a8a7a]">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={labelClass}
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {label}
            {props.required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
        )}
        <textarea
          id={inputId}
          ref={ref}
          className={cn(
            "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1C1410]",
            "placeholder:text-[#b8a898] resize-y min-h-[100px]",
            "transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500",
            "disabled:cursor-not-allowed disabled:bg-[#f8f5f0]",
            error ? borderError : borderNormal,
            className
          )}
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          {...props}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        {hint && !error && <p className="text-xs text-[#9a8a7a]">{hint}</p>}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, options, placeholder, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={labelClass}
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {label}
            {props.required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
        )}
        <select
          id={inputId}
          ref={ref}
          className={cn(
            "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1C1410]",
            "appearance-none cursor-pointer",
            "transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500",
            "disabled:cursor-not-allowed disabled:bg-[#f8f5f0]",
            error ? borderError : borderNormal,
            className
          )}
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-600">{error}</p>}
        {hint && !error && <p className="text-xs text-[#9a8a7a]">{hint}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";
