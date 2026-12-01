"use client";
import { useState } from "react";
import Image from "next/image";
import { PaymentMethod } from "@/interfaces/membershipInterface";
import PaymentMethodForm, {
  PaymentMethodFormData,
} from "@/components/payment/PaymentMethodForm";
import { addPaymentMethod, getPaymentMethods } from "@/lib/api/membershipService";
import { getPaymentMethodIcon } from "../config";
import PayPalCardVaultDialog from "@/components/payment/PayPalCardVaultDialog";

const SHOW_CARD_PAYMENT_OPTION = false;

interface PaymentMethodSelectionPopupProps {
  isOpen: boolean;
  onClose: () => void;
  paymentMethods: PaymentMethod[];
  selectedPaymentMethod: PaymentMethod | null;
  onPaymentMethodSelect: (method: PaymentMethod) => void;
  onPaymentMethodAdded?: (method: PaymentMethod) => void | Promise<void>;
  isBeta?: boolean;
}

export default function PaymentMethodSelectionPopup({
  isOpen,
  onClose,
  paymentMethods,
  selectedPaymentMethod,
  onPaymentMethodSelect,
  onPaymentMethodAdded,
  isBeta = false, // Set default to false for production
}: PaymentMethodSelectionPopupProps) {
  const [showCardDialog, setShowCardDialog] = useState(false);
  const [isSavingPaypal, setIsSavingPaypal] = useState(false);
  const [paypalError, setPaypalError] = useState<string | null>(null);
  if (!isOpen) return null;

  const validMethods = [
    ...(Array.isArray(paymentMethods) ? paymentMethods : []),
    ...(selectedPaymentMethod ? [selectedPaymentMethod] : []),
  ].filter((method, index, methods) =>
    Boolean(
      method?.vaultTokenId &&
        method.paymentMethodType &&
        (SHOW_CARD_PAYMENT_OPTION || method.paymentMethodType.toLowerCase() === "paypal") &&
        methods.findIndex((candidate) => candidate?.vaultTokenId === method.vaultTokenId) === index,
    ),
  );

  const handleMethodSelect = (method: PaymentMethod) => {
    onPaymentMethodSelect(method);
    onClose();
  };

  const handleCardSaved = async (method: PaymentMethod) => {
    setShowCardDialog(false);
    await onPaymentMethodAdded?.(method);
    onPaymentMethodSelect(method);
    onClose();
  };

  const handlePaypalSubmit = async (data: PaymentMethodFormData) => {
    setIsSavingPaypal(true);
    setPaypalError(null);
    try {
      const result = await addPaymentMethod({
        ...data,
        setAsDefault: validMethods.length === 0,
      });
      const approvalUrl = result?.approvalUrl || result?.data?.approvalUrl;
      if (approvalUrl) {
        window.location.href = approvalUrl;
        return;
      }

      const vaultTokenId = result?.vaultTokenId || result?.data?.vaultTokenId;
      if (!vaultTokenId) {
        throw new Error(
          "PayPal authorization isn't available yet. Please try again."
        );
      }

      const response = await getPaymentMethods();
      const methods = Array.isArray(response?.data) ? response.data : [];
      const addedMethod = methods.find(
        (method: PaymentMethod) => method.vaultTokenId === vaultTokenId,
      );
      if (!addedMethod) {
        throw new Error("Payment method was added but could not be loaded.");
      }

      await onPaymentMethodAdded?.(addedMethod);
      onPaymentMethodSelect(addedMethod);
      onClose();
    } catch (error: any) {
      setPaypalError(error?.message || "Could not add the PayPal account.");
    } finally {
      setIsSavingPaypal(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative mx-4 max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F6E2D1] bg-[#FFF9F0] p-6 shadow-lg sm:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary-brown sm:text-3xl">
            {!isBeta && validMethods.length === 0
              ? "Add a payment method"
              : "Select Payment Method"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment method dialog"
            className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
          >
            <Image src="/Close.svg" alt="Close" width={24} height={24} />
          </button>
        </div>

        {SHOW_CARD_PAYMENT_OPTION && !isBeta && validMethods.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCardDialog(true)}
            className="mb-5 w-full rounded-full bg-primary-purple px-6 py-3 text-lg font-semibold text-white hover:bg-[#601D86] transition-colors cursor-pointer"
          >
            Add a new credit or debit card
          </button>
        )}
        
        <div className="space-y-4 mb-8">
          {isBeta || validMethods.length === 0 ? (
            isBeta ? (
              <div className="rounded-xl border border-[#F6E2D1] bg-white/50 p-6 py-8 text-center text-primary-gray">
                <p className="mb-1 font-semibold text-primary-brown">No Saved Payment Methods</p>
                <p className="text-lg">
                  Payment methods are not collected or required during{" "}
                  <span className="font-medium text-tertiary-orange">
                    The Piano Room Beta
                  </span>.
                </p>
              </div>
            ) : (
              <>
                <p className="mb-5 text-sm font-medium text-[#391f0f]/70">
                  Add a payment method to continue with your membership.
                </p>

                {SHOW_CARD_PAYMENT_OPTION && (
                  <>
                    <section
                      aria-labelledby="membership-add-card-heading"
                      className="rounded-2xl border border-[#E8D8C7] bg-white/60 p-4"
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-purple text-sm font-bold text-white">
                          1
                        </span>
                        <div>
                          <h3
                            id="membership-add-card-heading"
                            className="text-base font-bold text-[#391f0f]"
                          >
                            Credit or debit card
                          </h3>
                          <p className="mt-0.5 text-sm text-[#391f0f]/65">
                            Enter card details securely in the card window.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCardDialog(true)}
                        className="w-full rounded-full bg-primary-purple px-6 py-3 text-base font-bold text-white shadow-md transition-colors hover:bg-[#601D86] cursor-pointer"
                      >
                        Add credit or debit card
                      </button>
                    </section>

                    <div className="my-5 flex items-center gap-3" aria-hidden="true">
                      <div className="h-px flex-1 bg-[#E8D8C7]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#391f0f]/50">
                        Or
                      </span>
                      <div className="h-px flex-1 bg-[#E8D8C7]" />
                    </div>
                  </>
                )}

                <section
                  aria-labelledby="membership-add-paypal-heading"
                  className="rounded-2xl border border-[#E8D8C7] bg-white/60 p-4"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-purple text-sm font-bold text-white">
                      2
                    </span>
                    <div>
                      <h3
                        id="membership-add-paypal-heading"
                        className="text-base font-bold text-[#391f0f]"
                      >
                        PayPal account
                      </h3>
                      <p className="mt-0.5 text-sm text-[#391f0f]/65">
                        Link an account using the email address on your PayPal profile.
                      </p>
                    </div>
                  </div>
                  {paypalError && (
                    <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                      {paypalError}
                    </p>
                  )}
                  <PaymentMethodForm
                    onSubmit={handlePaypalSubmit}
                    submitLabel="Continue with PayPal"
                    isLoading={isSavingPaypal}
                  />
                </section>
              </>
            )
          ) : (
            validMethods.map((method) => (
              <div
                key={method.vaultTokenId}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  selectedPaymentMethod?.vaultTokenId === method.vaultTokenId
                    ? 'border-primary-purple bg-purple-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
                onClick={() => handleMethodSelect(method)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-5 h-5">
                      <input
                        type="radio"
                        checked={selectedPaymentMethod?.vaultTokenId === method.vaultTokenId}
                        onChange={() => handleMethodSelect(method)}
                        className="w-5 h-5 text-primary-purple cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`relative flex h-[38px] w-[58px] items-center justify-center ${
                        method.paymentMethodType?.toLowerCase() === 'paypal' 
                          ? '' 
                          : 'rounded-3xl border-[#CCCCCC] bg-white'
                      }`}>
                        <Image
                          src={getPaymentMethodIcon(method.paymentMethodType?.toLowerCase() === 'paypal' ? 'paypal' : (method.maskedDetails?.brand || ''))}
                          fill
                          alt={method.paymentMethodType?.toLowerCase() === 'paypal' ? 'PayPal' : (method.maskedDetails?.brand || 'Card')}
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <div className="font-semibold text-black text-xl">
                          {method.paymentMethodType?.toLowerCase() === 'paypal'
                            ? 'PayPal Account'
                            : (method.maskedDetails?.displayName || `${method.maskedDetails?.brand || 'Card'} on file`)}
                        </div>
                        <div className="text-lg text-primary-gray">
                          {method.paymentMethodType?.toLowerCase() === 'paypal' ? (
                            method.maskedDetails?.paypal_account || '@unknown paypal account'
                          ) : (method.maskedDetails?.last4 ? `Ending in ${method.maskedDetails.last4}` : '')}
                        </div>
                        {method.isDefault && (
                          <div className="text-xl text-primary-purple font-medium">Default</div>
                        )}
                      </div>
                    </div>
                  </div>
                  {method.isExpired && (
                    <div className="text-sm text-red-600 font-medium bg-red-50 px-2 py-1 rounded">Expired</div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <PayPalCardVaultDialog
        open={SHOW_CARD_PAYMENT_OPTION && showCardDialog}
        onClose={() => setShowCardDialog(false)}
        onSuccess={handleCardSaved}
        setAsDefault={validMethods.length === 0}
      />
    </div>
  );
}