"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import AccountAndSettingsNav from "@/components/atoms/AccountAndSettingsNav";
import AuthorizedWrapper1 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper1";
import { authorizedWrapperTitles, settingsNavigation } from "@/utils/general";
import {
  addPaymentMethod,
  getPaymentMethods,
  getUserMembership,
  removePaymentMethod,
  setDefaultPaymentMethod,
} from "@/lib/api/membershipService";
import { PaymentMethod, UserMembership } from "@/interfaces/membershipInterface";
import { isMembershipDateExpired } from "@/lib/membershipExpiration";
import { getPaymentMethodIcon } from "@/app/(authorized)/account/membership/config";
import PaymentMethodForm, {
  PaymentMethodFormData,
} from "@/components/payment/PaymentMethodForm";
import PayPalCardVaultDialog from "@/components/payment/PayPalCardVaultDialog";
import "@/styles/primary-purple-scrollbar.css";

export default function PaymentMethodsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [membershipCheckLoading, setMembershipCheckLoading] = useState(true);
  const [membershipCheckError, setMembershipCheckError] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [showCardDialog, setShowCardDialog] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [busyToken, setBusyToken] = useState<string | null>(null);
  const [confirmRemoveToken, setConfirmRemoveToken] = useState<string | null>(null);

  const loadPaymentMethods = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await getPaymentMethods();
      setPaymentMethods(Array.isArray(res?.data) ? res.data : []);
    } catch (e: any) {
      setLoadError(e?.message || "Failed to load payment methods");
      setPaymentMethods([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPaymentMethods();
  }, [loadPaymentMethods]);

  const loadMembershipStatus = useCallback(async () => {
    setMembershipCheckLoading(true);
    setMembershipCheckError(false);
    try {
      setMembership(await getUserMembership());
    } catch {
      setMembership(null);
      setMembershipCheckError(true);
    } finally {
      setMembershipCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMembershipStatus();
  }, [loadMembershipStatus]);

  useEffect(() => {
    const paypalStatus = searchParams?.get("paypal");
    if (!paypalStatus) return;
    if (paypalStatus === "linked") {
      setActionError(null);
      setActionMessage("PayPal payment method linked successfully. Linking a payment method does not start or change your membership — to activate a paid plan, go to Membership and confirm your plan selection (you’ll be asked to approve the PayPal subscription).");
      void loadPaymentMethods();
    } else if (paypalStatus === "cancelled") {
      setActionMessage(null);
      setActionError("PayPal linking was cancelled.");
    } else if (paypalStatus === "expired") {
      setActionMessage(null);
      setActionError("PayPal linking session expired. Please try adding the payment method again.");
    } else if (paypalStatus === "duplicate") {
      setActionMessage(null);
      setActionError(
        "This PayPal account is already saved as a payment method. Remove the existing payment method below, then add it again."
      );
      setShowAddForm(false);
    } else if (paypalStatus === "error") {
      setActionMessage(null);
      const reason = searchParams?.get("reason");
      if (reason === "limit") {
        setActionError("This PayPal payment method is already linked to the maximum number of accounts (5).");
      } else {
        setActionError("Failed to link PayPal payment method. Please try again.");
      }
    }
    // Remove query params to avoid sticky messages
    try {
      router.replace("/account/payment-methods");
    } catch {
      // ignore
    }
  }, [searchParams, router, loadPaymentMethods]);

  useEffect(() => {
    const cardStatus = searchParams?.get("card");
    if (!cardStatus) return;
    if (cardStatus === "verified") {
      setActionError(null);
      setActionMessage("Card verification completed. Refreshing your payment methods...");
      void loadPaymentMethods();
    } else if (cardStatus === "cancelled") {
      setActionMessage(null);
      setActionError("Card verification was cancelled.");
    }
    try {
      router.replace("/account/payment-methods");
    } catch {
      // ignore
    }
  }, [searchParams, router, loadPaymentMethods]);

  const resetFeedback = () => {
    setActionError(null);
    setActionMessage(null);
  };

  const handleAdd = async (data: PaymentMethodFormData) => {
    setSaving(true);
    resetFeedback();
    try {
      const result = await addPaymentMethod({
        ...data,
        setAsDefault: paymentMethods.length === 0,
      });
      const approvalUrl = result?.approvalUrl || result?.data?.approvalUrl;
      if (approvalUrl) {
        window.location.href = approvalUrl;
        return;
      }
      if (!result?.vaultTokenId && !result?.data?.vaultTokenId) {
        throw new Error(
          "PayPal authorization isn't available yet — the backend must return an approvalUrl."
        );
      }
      setShowAddForm(false);
      setActionMessage("Payment method added.");
      await loadPaymentMethods();
    } catch (e: any) {
      if (e?.alreadyExists) {
        // Already on the payment methods page — close the form and point the
        // user at the existing method they need to remove first.
        setShowAddForm(false);
        setActionError(
          e?.message ||
            "This PayPal account is already saved. Remove the existing payment method below, then add it again."
        );
        await loadPaymentMethods();
        return;
      }
      setActionError(e?.message || "Could not add the payment method");
    } finally {
      setSaving(false);
    }
  };

  const handleCardSaved = async () => {
    setShowCardDialog(false);
    setShowAddForm(false);
    resetFeedback();
    setActionMessage("Card added. You can now use it for membership payments.");
    await loadPaymentMethods();
  };

  const handleSetDefault = async (vaultTokenId: string) => {
    setBusyToken(vaultTokenId);
    resetFeedback();
    try {
      await setDefaultPaymentMethod(vaultTokenId);
      setActionMessage("Default payment method updated.");
      await loadPaymentMethods();
    } catch (e: any) {
      setActionError(e?.message || "Could not update the default payment method");
    } finally {
      setBusyToken(null);
    }
  };

  const handleRemove = async (vaultTokenId: string) => {
    setBusyToken(vaultTokenId);
    resetFeedback();
    try {
      await removePaymentMethod(vaultTokenId);
      setConfirmRemoveToken(null);
      setActionMessage(
        paymentMethods.filter((method) => method.status?.toLowerCase() === "active").length <= 1
          ? "Your only saved payment method was removed. You can add another any time; this does not change any free or scholarship access."
          : "Payment method removed. Removing a saved method does not cancel an active membership."
      );
      await loadPaymentMethods();
    } catch (e: any) {
      const message = e?.message || "Could not remove the payment method";
      setActionError(
        /only saved payment method/i.test(message)
          ? "This is your only saved payment method and an active paid membership is still in effect. Add another payment method before removing it. Removing a saved method does not cancel your membership."
          : message,
      );
    } finally {
      setBusyToken(null);
    }
  };

  const isPaypal = (method: PaymentMethod) =>
    method.paymentMethodType?.toLowerCase() === "paypal";
  const activePaymentMethodCount = paymentMethods.filter(
    (method) => method.status?.toLowerCase() === "active",
  ).length;
  const hasActivePaidMembership = Boolean(
    membership?.status?.toLowerCase() === "active" &&
      membership.isPaid &&
      !isMembershipDateExpired(membership.nextRenewalAt),
  );

  return (
    <AuthorizedWrapper1
      pageTitle={authorizedWrapperTitles.AccountAndSettings}
      openedLink=""
    >
      <div className="h-full overflow-y-auto primary-purple-scrollbar pb-12 bg-[#FFF8F3]">
        <AccountAndSettingsNav currentPage={settingsNavigation.paymentMethods} />

        <div className="w-full max-w-[1112px] mx-auto px-4 sm:px-6 mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-montserrat text-3xl sm:text-4xl font-extrabold text-[#292524] tracking-tight">
                Payment methods
              </h1>
              <p className="mt-1.5 text-[#3B3531] font-semibold text-base sm:text-lg">
                Add, remove, and choose the default payment method used for membership charges.
              </p>
            </div>
            {!showAddForm && (
              <button
                type="button"
                onClick={() => {
                  resetFeedback();
                  setShowAddForm(true);
                }}
                className="rounded-full bg-primary-purple px-6 py-3 text-white text-base font-bold hover:bg-[#601D86] transition-colors cursor-pointer shadow-md"
              >
                + Add payment method
              </button>
            )}
          </div>

          <div className="mt-6 border-b-2 border-[#F5E1C8] w-full mb-6" />

          {actionError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-700 font-semibold">
              {actionError}
            </div>
          )}
          {actionMessage && (
            <div className="mb-4 rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-green-800 font-semibold">
              {actionMessage}
            </div>
          )}

          {showAddForm && (
            <div className="mb-8 rounded-2xl bg-[#FFF9F0] border border-[#F6E2D1] p-6 shadow-sm max-w-xl">
              <h2 className="text-2xl font-bold text-primary-brown mb-5">
                Add a payment method
              </h2>

              <section aria-labelledby="add-card-heading" className="rounded-2xl border border-[#E8D8C7] bg-white/60 p-4">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-purple text-sm font-bold text-white">
                    1
                  </span>
                  <div>
                    <h3 id="add-card-heading" className="text-base font-bold text-[#391f0f]">
                      Credit or debit card
                    </h3>
                    <p className="mt-0.5 text-sm text-[#391f0f]/65">
                      Enter card details securely in the card window.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetFeedback();
                    setShowCardDialog(true);
                  }}
                  className="w-full rounded-full bg-primary-purple px-6 py-3 text-base font-bold text-white hover:bg-[#601D86] transition-colors cursor-pointer shadow-md"
                >
                  Add credit or debit card
                </button>
              </section>

              <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <div className="h-px flex-1 bg-[#E8D8C7]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#391f0f]/50">Or</span>
                <div className="h-px flex-1 bg-[#E8D8C7]" />
              </div>

              <section aria-labelledby="add-paypal-heading" className="rounded-2xl border border-[#E8D8C7] bg-white/60 p-4">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-purple text-sm font-bold text-white">
                    2
                  </span>
                  <div>
                    <h3 id="add-paypal-heading" className="text-base font-bold text-[#391f0f]">
                      PayPal account
                    </h3>
                    <p className="mt-0.5 text-sm text-[#391f0f]/65">
                      Link an account using the email address on your PayPal profile.
                    </p>
                  </div>
                </div>
                <PaymentMethodForm
                  onSubmit={handleAdd}
                  submitLabel="Continue with PayPal"
                  isLoading={saving}
                />
              </section>

              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  resetFeedback();
                }}
                disabled={saving}
                className="mt-5 w-full rounded-full border border-primary-purple py-3.5 text-center text-base font-bold text-primary-purple hover:bg-[#FBF5FF] transition-all cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          )}

          {loading ? (
            <p className="text-primary-gray text-xl font-medium">Loading payment methods...</p>
          ) : loadError ? (
            <div className="rounded-2xl bg-white border border-[#F6E2D1] p-8 text-center">
              <p className="text-red-600 text-xl font-semibold mb-2">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadPaymentMethods()}
                className="text-primary-purple text-lg font-bold underline cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : paymentMethods.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#F6E2D1] p-10 text-center">
              <p className="text-2xl font-bold text-primary-brown mb-2">
                No payment methods yet
              </p>
              <p className="text-lg text-primary-gray mb-6">
                Add a card or link your PayPal account to pay for memberships and shop orders.
              </p>
              {!showAddForm && (
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="rounded-full bg-primary-purple px-8 py-3.5 text-white text-lg font-bold hover:bg-[#601D86] transition-colors cursor-pointer shadow-md"
                >
                  Add your first payment method
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {paymentMethods.map((method) => {
                const busy = busyToken === method.vaultTokenId;
                const confirming = confirmRemoveToken === method.vaultTokenId;
                const isOnlyActiveMethod =
                  method.status?.toLowerCase() === "active" &&
                  activePaymentMethodCount <= 1;
                const isLinkedToCurrentPaidMembership =
                  hasActivePaidMembership &&
                  membership?.vaultTokenId === method.vaultTokenId;
                const removalBlocked =
                  isLinkedToCurrentPaidMembership ||
                  (isOnlyActiveMethod &&
                    (hasActivePaidMembership ||
                      membershipCheckLoading ||
                      membershipCheckError));
                return (
                  <div
                    key={method.vaultTokenId}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 bg-white p-5 transition-all ${
                      method.isDefault ? "border-primary-purple shadow-md" : "border-[#F6E2D1]"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`relative flex h-[38px] w-[58px] shrink-0 items-center justify-center ${
                          isPaypal(method) ? "" : "rounded-3xl border-[#CCCCCC] bg-white"
                        }`}
                      >
                        <Image
                          src={getPaymentMethodIcon(
                            isPaypal(method) ? "paypal" : method.maskedDetails?.brand || ""
                          )}
                          fill
                          alt={isPaypal(method) ? "PayPal" : method.maskedDetails?.brand || "Card"}
                          className="object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-black text-xl">
                            {isPaypal(method)
                              ? "PayPal Account"
                              : method.maskedDetails?.displayName || "Payment Method"}
                          </p>
                          {method.isDefault && (
                            <span className="rounded-lg bg-primary-purple px-2 py-0.5 text-xs font-black text-white">
                              Default
                            </span>
                          )}
                          {method.isExpired && (
                            <span className="rounded-lg bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">
                              Expired
                            </span>
                          )}
                        </div>
                        <p className="text-lg text-primary-gray">
                          {isPaypal(method)
                            ? method.maskedDetails?.paypal_account || "Linked PayPal account"
                            : method.maskedDetails?.last4
                            ? `Ending in ${method.maskedDetails.last4}${
                                method.maskedDetails?.expiryMonth
                                  ? ` · Expires ${method.maskedDetails.expiryMonth}/${method.maskedDetails.expiryYear || "----"}`
                                  : ""
                              }`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {!method.isDefault && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSetDefault(method.vaultTokenId)}
                          className="rounded-full border border-primary-purple px-5 py-2 text-primary-purple font-bold hover:bg-[#FBF5FF] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {busy && !confirming ? "Working..." : "Set as default"}
                        </button>
                      )}
                      {confirming ? (
                        removalBlocked ? (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveToken(null)}
                            className="rounded-full border border-gray-300 px-5 py-2 text-gray-700 font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                          >
                            Keep payment method
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleRemove(method.vaultTokenId)}
                              className="rounded-full bg-red-600 px-5 py-2 text-white font-bold hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-60"
                            >
                              {busy ? "Removing..." : "Confirm remove"}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setConfirmRemoveToken(null)}
                              className="rounded-full border border-gray-300 px-5 py-2 text-gray-700 font-bold hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-60"
                            >
                              Keep
                            </button>
                          </>
                        )
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            resetFeedback();
                            setConfirmRemoveToken(method.vaultTokenId);
                          }}
                          className="rounded-full border border-red-300 px-5 py-2 text-red-600 font-bold hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {confirming && removalBlocked && (
                      <div className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
                        <p className="font-semibold">
                          {membershipCheckLoading || membershipCheckError
                            ? "We need to verify your membership before removing this payment method. Please wait or retry the membership check; the method has not been removed."
                            : isLinkedToCurrentPaidMembership
                              ? "This payment method is currently linked to your active paid membership. Removing a saved payment method does not cancel that membership. Manage or cancel the membership before removing this method."
                              : "This is your only saved payment method and an active paid membership is still in effect. Add another payment method before removing it. Removing a saved method does not cancel your membership."}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {membershipCheckError && (
                            <button
                              type="button"
                              onClick={() => void loadMembershipStatus()}
                              className="rounded-full bg-primary-purple px-5 py-2 font-bold text-white hover:bg-[#601D86] transition-colors"
                            >
                              Retry check
                            </button>
                          )}
                          {!membershipCheckLoading && !membershipCheckError && !isLinkedToCurrentPaidMembership && (
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmRemoveToken(null);
                                setShowAddForm(true);
                                resetFeedback();
                              }}
                              className="rounded-full bg-primary-purple px-5 py-2 font-bold text-white hover:bg-[#601D86] transition-colors"
                            >
                              Add another payment method
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    {confirming && !removalBlocked && isOnlyActiveMethod && (
                      <div className="w-full rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-900">
                        <p className="font-semibold">
                          You don’t have an active paid membership, so you can remove your only saved payment method. This won’t change any free or scholarship access, and you can add a payment method again at any time.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      <PayPalCardVaultDialog
        open={showCardDialog}
        onClose={() => setShowCardDialog(false)}
        onSuccess={handleCardSaved}
        setAsDefault={paymentMethods.length === 0}
      />
    </AuthorizedWrapper1>
  );
}
