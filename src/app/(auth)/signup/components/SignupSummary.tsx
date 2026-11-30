"use client";

import { useState } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { completeSignup } from "@/lib/api/authService";
import {
  membershipChoiceAtom,
  membershipTypes,
  signupStepAtom,
  signupFormDataAtom,
  signupPaymentMethodAtom,
  resetSignupStateAtom,
  appliedCouponAtom,
} from "@/utils/stores";

interface SignupSummaryProps {
  onComplete?: () => void;
}

const membershipDetails: Record<string, { label: string; price: number; id: string | number }> = {
  [membershipTypes["24-hours"]]: { label: "24-Hour Membership", price: 1.99, id: 1 },
  [membershipTypes["monthly-access"]]: { label: "Monthly Membership", price: 29.99, id: 2 },
  [membershipTypes["scholarship"]]: { label: "Scholarship Membership", price: 0, id: "local-scholarship-001" },
  [membershipTypes["yearly-access"]]: { label: "Yearly Membership", price: 239.88, id: 4 },
  [membershipTypes["basic-access"]]: { label: "Basic Membership", price: 0, id: 5 },
};

export default function SignupSummary({ onComplete }: SignupSummaryProps) {
  const setSignupStep = useSetAtom(signupStepAtom);
  const resetSignupState = useSetAtom(resetSignupStateAtom);
  const membershipChoice = useAtomValue(membershipChoiceAtom);
  const formData = useAtomValue(signupFormDataAtom);
  const appliedCoupon = useAtomValue(appliedCouponAtom);
  const paymentMethod = useAtomValue(signupPaymentMethodAtom);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selected = membershipChoice ? membershipDetails[membershipChoice] : null;
  const hasMatchingCoupon =
    !!appliedCoupon &&
    !!selected &&
    String(appliedCoupon.membershipId) === String(selected.id);
  const displayedPrice = hasMatchingCoupon
    ? appliedCoupon.finalAmount
    : selected?.price ?? 0;

  const userEmail = formData?.email || "";
  const userName = formData?.fullName || "";
  const membershipId = selected ? selected.id : 3;
  const paymentMethodLabel = !paymentMethod
    ? "Not selected"
    : paymentMethod.paymentMethodType === "card"
      ? `${(paymentMethod.brand || "Card").toUpperCase()} ending in ${paymentMethod.last4 || "****"}`
      : `PayPal${paymentMethod.paypalEmail ? ` (${paymentMethod.paypalEmail})` : ""}`;

  // Fixed static end date regardless of sign-up timestamp
  const END_DATE_TEXT = "Membership ends November 27, 2026";

  const handleFinish = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await completeSignup(
        userEmail,
        membershipId,
        paymentMethod
          ? {
              paymentMethodType: paymentMethod.paymentMethodType,
              ...(paymentMethod.signupVaultTokenId
                ? { signupVaultTokenId: paymentMethod.signupVaultTokenId }
                : {}),
              ...(paymentMethod.paypalEmail
                ? { paypalEmail: paymentMethod.paypalEmail }
                : {}),
            }
          : undefined,
      );
      const payload = result?.data;

      if (!result.ok) {
        throw new Error(
          payload?.message || "Failed to create account and membership."
        );
      }

      if (payload?.approvalUrl) {
        window.location.href = payload.approvalUrl;
        return;
      }

      if (onComplete) {
        onComplete();
      } else {
        setSignupStep(6); // Advance to Success Screen
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Nothing has been created yet — clear the whole wizard, including the
    // persisted step and identity, so a fresh signup starts from step 1.
    resetSignupState();
  };

  return (
    <div className="w-full flex items-center justify-center py-6">
      <section className="w-full max-w-[620px]">
        <div className="bg-[#2B0A4D] rounded-2xl p-8 sm:p-12 text-white shadow-2xl">
          
          {/* Header */}
          <h1 className="font-montserrat text-5xl sm:text-6xl font-extrabold mb-1 tracking-tight">
            Summary
          </h1>
          <p className="text-base sm:text-lg text-purple-200/90 mb-8 font-medium">
            Step 5 of 5
          </p>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-6 bg-red-500/20 border border-red-500 text-red-200 p-4 rounded-xl text-sm font-semibold">
              {errorMessage}
            </div>
          )}

          <div className="space-y-7">
            {/* Name */}
            <div>
              <p className="text-[#FACC15] font-extrabold text-xl sm:text-2xl">Name</p>
              <p className="text-white font-semibold text-lg sm:text-xl mt-1">
                {userName}
              </p>
            </div>

            {/* Email */}
            <div>
              <p className="text-[#FACC15] font-extrabold text-xl sm:text-2xl">Email</p>
              <p className="text-white font-semibold text-lg sm:text-xl mt-1">
                {userEmail}
              </p>
            </div>

            {/* Payment method */}
            <div>
              <p className="text-[#FACC15] font-extrabold text-xl sm:text-2xl">Payment method</p>
              <p className="text-white font-semibold text-lg sm:text-xl mt-1">
                {paymentMethodLabel}
              </p>
            </div>

            {/* Membership */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[#FACC15] font-extrabold text-xl sm:text-2xl">Membership</p>
                <p className="text-white font-semibold text-lg sm:text-xl mt-1">
                  {selected ? selected.label : "Scholarship Membership"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSignupStep(3)}
                className="text-white text-base sm:text-lg font-bold underline hover:opacity-80 transition-opacity shrink-0 mt-0.5 cursor-pointer"
              >
                Edit
              </button>
            </div>

            {/* Total & Fixed End Date */}
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[#FACC15] font-extrabold text-xl sm:text-2xl">Total</p>
                <p className="text-white font-bold text-xl sm:text-2xl">
                  ${displayedPrice.toFixed(2)}
                </p>
              </div>
              <p className="text-right text-sm sm:text-base text-purple-200/90 font-medium mt-1">
                {END_DATE_TEXT}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-10 flex flex-col gap-4">
            <button
              type="button"
              onClick={handleFinish}
              disabled={isLoading}
              className={`w-full py-4 px-6 rounded-full font-extrabold text-lg sm:text-xl transition-all shadow-md text-center ${
                isLoading
                  ? "bg-[#BBB5C6] text-gray-700 cursor-not-allowed"
                  : "bg-[#EAB308] hover:bg-[#d97706] text-black cursor-pointer"
              }`}
            >
              {isLoading ? "Setting up membership..." : "Complete Setting up Membership"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-full border-2 border-[#FACC15] text-[#FACC15] font-extrabold text-lg sm:text-xl hover:bg-white/5 transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>

        </div>
      </section>
    </div>
  );
}