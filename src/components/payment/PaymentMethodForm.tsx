"use client";

import { FormEvent, useState } from "react";

export interface PaypalPaymentData {
  paymentMethodType: "paypal";
  paypalEmail: string;
}

export type PaymentMethodFormData = PaypalPaymentData;

type FormErrors = Partial<Record<string, string>>;

interface PaymentMethodFormProps {
  onSubmit: (data: PaymentMethodFormData) => void | Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
  isLoading?: boolean;
}

const inputClasses =
  "w-full rounded-xl border border-[#391f0f]/30 bg-[#FFFDF5] px-4 py-3 text-[15px] font-medium text-[#391f0f] placeholder:text-[#391f0f]/40 focus:outline-none focus:border-primary-purple transition-colors";

/**
 * PayPal wallet linking form. Cards are added through PayPalCardVaultDialog,
 * which uses PayPal-hosted card fields and never handles raw card numbers.
 */
export default function PaymentMethodForm({
  onSubmit,
  onCancel,
  submitLabel = "Save payment method",
  isLoading = false,
}: PaymentMethodFormProps) {
  const [paypalEmail, setPaypalEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const next: FormErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paypalEmail.trim())) {
      next.paypalEmail = "Enter a valid PayPal email";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    await onSubmit({
      paymentMethodType: "paypal",
      paypalEmail: paypalEmail.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div>
        <label htmlFor="pm-paypal-email" className="mb-1 block text-xs font-bold text-[#391f0f]">
          PayPal email
        </label>
        <input
          id="pm-paypal-email"
          type="email"
          autoComplete="email"
          value={paypalEmail}
          onChange={(e) => setPaypalEmail(e.target.value)}
          placeholder="you@example.com"
          className={inputClasses}
        />
        {errors.paypalEmail && (
          <p className="mt-1 text-xs font-semibold text-red-600">
            {errors.paypalEmail}
          </p>
        )}
      </div>
      <p className="text-sm text-[#391f0f]/70 font-medium">
        You&apos;ll be redirected to PayPal to authorize this payment method.
      </p>

      <div className="mt-2 flex flex-col gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full rounded-full py-3.5 text-center text-base font-bold transition-all ${
            isLoading
              ? "bg-gray-400 text-gray-600 cursor-not-allowed"
              : "bg-primary-purple text-white hover:bg-[#601D86] cursor-pointer"
          }`}
        >
          {isLoading ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="w-full rounded-full border border-primary-purple py-3.5 text-center text-base font-bold text-primary-purple hover:bg-[#FBF5FF] transition-all cursor-pointer disabled:opacity-60"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
