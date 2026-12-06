"use client";

import { useState } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import SignupHeader from "./SignupHeader";
import Button1 from "@/components/atoms/Button1";
import PaymentMethodForm, {
  PaymentMethodFormData,
} from "@/components/payment/PaymentMethodForm";
import {
  membershipChoiceAtom,
  membershipTypes,
  signupPaymentMethodAtom,
  signupStepAtom,
} from "@/utils/stores";

const FREE_MEMBERSHIPS: string[] = [
  membershipTypes["scholarship"],
  membershipTypes["basic-access"],
];

export default function SignupPayment() {
  const setSignupStep = useSetAtom(signupStepAtom);
  const membershipChoice = useAtomValue(membershipChoiceAtom);
  const setPaymentMethod = useSetAtom(signupPaymentMethodAtom);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFreeMembership = FREE_MEMBERSHIPS.includes(membershipChoice);

  const handleNextStep = () => {
    setSignupStep(5);
  };

  const handleBackStep = () => {
    setSignupStep(3); // Navigates Jotai state directly back to Step 3 (Membership)
  };

  const handlePaymentSubmit = async (data: PaymentMethodFormData) => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      setPaymentMethod({
        paymentMethodType: "paypal",
        paypalEmail: data.paypalEmail,
      });
      setSignupStep(5);
    } catch (error: any) {
      console.error("Payment step failed:", error);
      setErrorMessage(
        error?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="w-[26vw] min-w-[420px] max-w-[560px] mx-auto py-6 flex flex-col justify-center">
      <SignupHeader
        navName="Membership"
        onBack={handleBackStep}
        stepNum={4}
        totalSteps={5}
        stepName={
          isFreeMembership ? "Payment method" : "Add your payment method"
        }
      />

      <div className="my-6">
        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-500 bg-red-500/20 p-4 text-sm font-semibold text-red-200">
            {errorMessage}
          </div>
        )}
        {isFreeMembership ? (
          <div className="rounded-2xl bg-white/10 border border-white/20 p-6 text-white space-y-2">
            <p className="font-bold text-lg">No payment method required</p>
            <p className="text-sm text-purple-100">
              Your selected membership is free, so you can skip this step and
              continue to the summary.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#F6E2D1] bg-[#FFF9F0] p-6 shadow-sm">
            <h2 className="mb-5 text-2xl font-bold text-primary-brown">
              Add a payment method
            </h2>

            <section
              aria-labelledby="signup-add-paypal-heading"
              className="rounded-2xl border border-[#E8D8C7] bg-white/60 p-4"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-purple text-sm font-bold text-white">
                  1
                </span>
                <div>
                  <h3
                    id="signup-add-paypal-heading"
                    className="text-base font-bold text-[#391f0f]"
                  >
                    PayPal account
                  </h3>
                  <p className="mt-0.5 text-sm text-[#391f0f]/65">
                    Link an account using the email address on your PayPal profile.
                  </p>
                </div>
              </div>
              <PaymentMethodForm
                onSubmit={handlePaymentSubmit}
                isLoading={isSaving}
                submitLabel="Continue with PayPal"
              />
            </section>
          </div>
        )}
      </div>

      {isFreeMembership && (
        <div className="pt-2 text-center">
          <Button1
            type="button"
            text="Continue to Summary"
            onClick={handleNextStep}
          />
        </div>
      )}
    </section>
  );
}
