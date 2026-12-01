"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import AccountAndSettingsNav from "@/components/atoms/AccountAndSettingsNav";
import AuthorizedWrapper1 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper1";
import {
  authorizedWrapperTitles,
  settingsNavigation,
} from "@/utils/general";
import { 
  getPlanInfo, 
  getUserMembership, 
  getPaymentMethods, 
  normalizePaymentMethodsResponse,
  previewMembershipUpgrade, 
  requestMembershipUpgrade,
  validateMembershipCouponCode,
} from "@/lib/api/membershipService";
import Payment from "@/app/(authorized)/account/membership/components/Payment";
import PlanCard from "@/app/(authorized)/account/membership/components/PlanCard";
import Popup from "@/app/(authorized)/account/membership/components/Popup";
import PaymentMethodSelectionPopup from "@/app/(authorized)/account/membership/components/PaymentMethodSelectionPopup";
import PaymentReceipt from "@/components/payment/PaymentReceipt";
import { 
  UserMembership, 
  MembershipLevelId, 
  Plan, 
  PaymentMethod, 
  UpgradePreview, 
  UpgradeResponse 
} from "@/interfaces/membershipInterface";
import { PopupType, ButtonConfig, getYearlyPriceMultiplier } from "@/app/(authorized)/account/membership/config";
import "@/styles/primary-purple-scrollbar.css";

// Map planId slug from URL to MembershipLevelId
const PLAN_ID_MAP: Record<string, MembershipLevelId> = {
  'yearly': MembershipLevelId.YEAR,
  'monthly': MembershipLevelId.MONTH,
  'daily': MembershipLevelId.DAY,
  'free': MembershipLevelId.FREE,
  'basic': MembershipLevelId.BASIC,
};

const MEMBERSHIP_ID_MAP: Record<MembershipLevelId, string> = {
  [MembershipLevelId.FREE]: "003",
  [MembershipLevelId.DAY]: "001",
  [MembershipLevelId.MONTH]: "002",
  [MembershipLevelId.YEAR]: "004",
  [MembershipLevelId.BASIC]: "5",
};

function parseMembershipDate(value: string | Date): Date {
  const raw = value instanceof Date ? value.toISOString() : value;
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw);
}

function formatMembershipDate(value?: string | Date | null): string {
  if (!value) return "Not available";
  const date = parseMembershipDate(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getProjectedEndDate(
  levelId: MembershipLevelId,
  startsAt: Date,
): string | null {
  if (levelId === MembershipLevelId.BASIC) return "9999-12-31";

  const base = new Date(startsAt);

  switch (levelId) {
    case MembershipLevelId.YEAR:
    case MembershipLevelId.FREE:
      base.setFullYear(base.getFullYear() + 1);
      break;
    case MembershipLevelId.MONTH:
      base.setMonth(base.getMonth() + 1);
      break;
    case MembershipLevelId.DAY:
      base.setDate(base.getDate() + 1);
      break;
  }

  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, "0");
  const day = String(base.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function UpgradeConfirmationPage() {
  const router = useRouter();
  const params = useParams();
  const planId = params.planId as string;
  
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [upgradePreview, setUpgradePreview] = useState<UpgradePreview | null>(null);
  const [upgradePreviewError, setUpgradePreviewError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showBackConfirmationPopup, setShowBackConfirmationPopup] = useState(false);
  const [showPaymentMethodPopup, setShowPaymentMethodPopup] = useState(false);
  const [showScholarshipWarningPopup, setShowScholarshipWarningPopup] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponVerified, setCouponVerified] = useState(false);
  const [couponFinalAmount, setCouponFinalAmount] = useState<number | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [switching, setSwitching] = useState<boolean>(false);
  const [switchSuccess, setSwitchSuccess] = useState<boolean>(false);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [amountPaid, setAmountPaid] = useState<number | null>(null);
  const [effectiveDate, setEffectiveDate] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState<boolean>(false);

  const levelId = PLAN_ID_MAP[planId];
  const isScholarshipPlan = levelId === MembershipLevelId.FREE;
  const isBasicPlan = levelId === MembershipLevelId.BASIC;

  useEffect(() => {
    let isMounted = true;
    
    if (!levelId) {
      setError("Invalid plan selected");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const [userMembership, planDetails, paymentMethodsData] = await Promise.all([
          getUserMembership(),
          getPlanInfo(levelId),
          getPaymentMethods()
        ]);
        
        if (!isMounted) return;
        
        setMembership(userMembership);
        setSelectedPlan({ 
          ...planDetails, 
          isCurrent: false,
          isPopular: planDetails.levelId === MembershipLevelId.YEAR,
          yearlyPrice: (planDetails.price * getYearlyPriceMultiplier(levelId)).toFixed(2)
        });

        // Expired or missing memberships are returned as null so the user can
        // select a replacement plan. Only redirect when a current membership
        // already matches the selected tier.
        if (userMembership?.levelId === levelId) {
          setTimeout(() => {
            router.push('/account/membership');
          }, 1000);
          return;
        }

        // Prompt warning if user moves off scholarship plan
        if (
          userMembership?.levelId === MembershipLevelId.FREE &&
          userMembership.membershipType === "scholarship" &&
          levelId !== MembershipLevelId.FREE
        ) {
          setShowScholarshipWarningPopup(true);
        }
        
        const methods = normalizePaymentMethodsResponse(paymentMethodsData).filter(
          (method) => method.paymentMethodType?.toLowerCase() === "paypal",
        );
        setPaymentMethods(methods);
        const defaultMethod = methods.find((method: PaymentMethod) => method.isDefault) || methods[0];
        setSelectedPaymentMethod(defaultMethod);
        
        if (planDetails?.levelId) {
          const newMembershipId =
            MEMBERSHIP_ID_MAP[planDetails.levelId as MembershipLevelId];
          if (newMembershipId) {
            try {
              const preview = await previewMembershipUpgrade(newMembershipId);
              if (!isMounted) return;
              setUpgradePreview(preview);
            } catch (previewError) {
              console.warn('Failed to load switch preview:', previewError);
              if (isMounted) {
                setUpgradePreviewError(
                  "Plan dates could not be calculated from the server. Please refresh before confirming."
                );
              }
            }
          }
        }
        
      } catch (e: any) {
        if (!isMounted) return;
        setError(e?.message || "Failed to load plan details");
      } finally {
        if (!isMounted) return;
        setLoading(false);
      }
    })();
    
    return () => {
      isMounted = false;
    };
  }, [levelId, router]);

  const handleBackButton = () => {
    // Correct route target back to main dashboard
    router.push('/account/membership');
  };

  const handleBackClick = () => {
    setShowBackConfirmationPopup(true);
  };

  const handleConfirmBack = () => {
    setShowBackConfirmationPopup(false);
    handleBackButton();
  };

  const handleCancelBack = () => {
    setShowBackConfirmationPopup(false);
  };

  const handleSwitch = async () => {
    if (switching) return;
    if (!selectedPlan) {
      setSwitchError("No plan selected.");
      return;
    }
    if (!upgradePreview?.effectiveDate || !upgradePreview?.projectedEndDate) {
      setSwitchError("We could not verify the plan dates with the server. Please refresh and try again.");
      return;
    }
    if (isScholarshipPlan && !couponVerified) {
      setSwitchError("Enter and verify your scholarship code before activating this membership.");
      return;
    }
    if (
      !isScholarshipPlan &&
      !isBasicPlan &&
      !selectedPaymentMethod &&
      !(couponVerified && couponFinalAmount === 0)
    ) {
      setSwitchError(null);
      setShowPaymentMethodPopup(true);
      return;
    }

    try {
      setSwitching(true);
      setSwitchError(null);

      const newMembershipId = MEMBERSHIP_ID_MAP[selectedPlan.levelId];
      if (!newMembershipId) {
        throw new Error('Invalid membership plan selected');
      }

      const response: UpgradeResponse = await requestMembershipUpgrade(
        newMembershipId,
        isScholarshipPlan || isBasicPlan ? undefined : selectedPaymentMethod?.vaultTokenId,
        'immediate',
        couponVerified ? couponCode.trim() : undefined,
      );

      if (response.success) {
        if (response.approvalUrl) {
          window.location.href = response.approvalUrl;
          return;
        }

        setEffectiveDate(response.effectiveDate || null);
        setTransactionId(response.paypalTransactionId || null);
        setAmountPaid(typeof response.amountPaid === "number" ? response.amountPaid : null);
          setShowReceipt(!isScholarshipPlan && !isBasicPlan);

        try {
          const updatedMembership = await getUserMembership();
          setMembership(updatedMembership);
        } catch (error) {
          console.warn('Failed to refresh membership:', error);
        }

        window.dispatchEvent(new Event("membership-updated"));
        setSwitchSuccess(true);
        
      } else {
        const error = new Error(response.error || 'Switch failed');
        (error as any).transactionId = response.membershipHistoryId;
        throw error;
      }

    } catch (error: any) {
      setSwitchError(error.message || 'Failed to switch membership');
      let transactionId = null;
      
      if (error.transactionId) {
        transactionId = error.transactionId;
      } else if (error.response?.data?.membershipHistoryId) {
        transactionId = error.response.data.membershipHistoryId;
      } else if (error.response?.membershipHistoryId) {
        transactionId = error.response.membershipHistoryId;
      }
      
      setTransactionId(transactionId);
    } finally {
      setSwitching(false);
    }
  };

  const handlePaymentMethodChange = (method: PaymentMethod) => {
    setSelectedPaymentMethod(method);
  };

  const handlePaymentMethodAdded = (method: PaymentMethod) => {
    setPaymentMethods((current) => [
      ...current.filter((item) => item.vaultTokenId !== method.vaultTokenId),
      method,
    ]);
    setSelectedPaymentMethod(method);
    setSwitchError(null);
  };

  const handleApplyCoupon = async () => {
    const code = couponCode.trim();
    if (!code) {
      setCouponVerified(false);
      setCouponFinalAmount(null);
      setCouponError(isScholarshipPlan ? "Enter your scholarship code to continue." : "Enter a coupon code to apply.");
      return;
    }

    const memberId = MEMBERSHIP_ID_MAP[levelId];
    if (!memberId) {
      setCouponError("The selected membership plan could not be identified.");
      return;
    }

    setValidatingCoupon(true);
    setCouponError(null);
    setCouponVerified(false);
    setCouponFinalAmount(null);
    try {
      const result = await validateMembershipCouponCode(memberId, code);
      setCouponVerified(true);
      setCouponFinalAmount(Number(result.finalAmount));
      setSwitchError(null);
    } catch (error: any) {
      setCouponError(error?.message || "That coupon could not be applied to this plan.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleScholarshipWarningConfirm = () => {
    setShowScholarshipWarningPopup(false);
  };

  const handleScholarshipWarningCancel = () => {
    setShowScholarshipWarningPopup(false);
    router.push('/account/membership');
  };

  const handleRetry = () => {
    setSwitchError(null);
    setTransactionId(null);
    setAmountPaid(null);
    setSwitching(false);
  };

  const membershipDateLabel = membership?.nextRenewalAt
    ? formatMembershipDate(membership.nextRenewalAt)
    : null;
  const plannedStartDate = upgradePreview?.effectiveDate || null;
  const projectedEndDate =
    upgradePreview?.projectedEndDate ||
    (plannedStartDate
      ? getProjectedEndDate(
          selectedPlan?.levelId || levelId || MembershipLevelId.MONTH,
          parseMembershipDate(plannedStartDate),
        )
      : null);

  const paymentButtons: ButtonConfig[] = [
    {
      onClick: () => setShowPaymentMethodPopup(true),
      text: 'Add payment method',
      disabled: false,
      loading: false,
      style: 'w-full rounded-full bg-primary-purple px-6 py-5 text-center text-white cursor-pointer'
    },
    {
      onClick: handleBackClick,
      text: 'Back',
      disabled: false,
      loading: false,
      style: 'w-full rounded-full px-6 py-5 text-center border border-primary-purple text-primary-purple cursor-pointer'
    }
  ];

  if (loading) {
    return (
      <AuthorizedWrapper1
        pageTitle={authorizedWrapperTitles.AccountAndSettings}
        openedLink=""
      >
        <AccountAndSettingsNav currentPage={settingsNavigation.membership} />
        <div className="mt-4 w-full">
          <p className="text-primary-gray text-2xl 3xl:text-3xl 4xl:text-4xl font-medium pt-[1%]">
            Loading plan details...
          </p>
        </div>
      </AuthorizedWrapper1>
    );
  }

  if (error || !selectedPlan) {
    return (
      <AuthorizedWrapper1
        pageTitle={authorizedWrapperTitles.AccountAndSettings}
        openedLink=""
      >
        <AccountAndSettingsNav currentPage={settingsNavigation.membership} />
        <div className="mt-4 w-full">
          <p className="text-red-600 text-2xl 3xl:text-3xl 4xl:text-4xl font-medium pt-[1%]">
            {error || "Plan not found"}
          </p>
          <button 
            onClick={handleBackButton}
            className="mt-4 text-primary-purple text-xl underline cursor-pointer"
          >
            ← Back to membership
          </button>
        </div>
      </AuthorizedWrapper1>
    );
  }

  return (
    <AuthorizedWrapper1
      pageTitle={authorizedWrapperTitles.AccountAndSettings}
      openedLink=""
    >
      <div className="h-full overflow-y-auto primary-purple-scrollbar">
        <AccountAndSettingsNav currentPage={settingsNavigation.membership} />

        <div className="mt-4 w-full">
          <button 
            className="mb-6 flex items-center gap-2 text-primary-purple cursor-pointer" 
            onClick={handleBackButton}
          >
            <Image
              className="h-5 w-5 shrink-0"
              src="/memberships/upgrade/arrow_back_FILL0_wght400_GRAD0_opsz24 1.svg"
              alt="Back arrow"
              width={20}
              height={20}
            />
            Your membership
          </button>

          {switchSuccess ? (
            <>
              <div className="flex items-center gap-4 mb-4">
                <Image
                  src="/memberships/Payment/charm_circle-tick.svg"
                  alt="Success"
                  width={40}
                  height={40}
                  className="flex-shrink-0"
                />
                <h1 className="font-montserrat text-5xl font-medium text-primary-brown 3xl:text-6xl 4xl:text-7xl">
                  {isScholarshipPlan
                    ? "Scholarship Activated"
                    : isBasicPlan
                      ? "Basic Membership Active"
                      : "Membership Active"}
                </h1>
              </div>
              <p className="text-primary-gray text-2xl 3xl:text-3xl 4xl:text-4xl font-medium mt-[2%]">
                {isScholarshipPlan
                  ? "Your scholarship code was verified and your Scholarship membership is now active."
                  : isBasicPlan
                    ? "Your Basic membership is now active. It includes limited access; choose a paid plan or scholarship for full access."
                    : amountPaid === 0
                    ? `Your coupon covered the full price of your ${selectedPlan?.planName} membership, which is now active.`
                    : `Your ${selectedPlan?.planName} membership is active.${selectedPaymentMethod ? " Your saved payment method was used to start the subscription" : ""}${amountPaid !== null ? ` with a payment of $${amountPaid.toFixed(2)}` : ""}`}
                {membershipDateLabel
                  ? ` Your ${selectedPlan.levelId === MembershipLevelId.DAY ? "access expiration" : "next renewal"} is ${membershipDateLabel}.`
                  : ""}
                {effectiveDate ? ` It took effect on ${new Date(effectiveDate).toLocaleDateString()}.` : ""}
                {" "}Your dashboard, lessons, games, and music tools are now available.
              </p>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="mt-6 rounded-full bg-primary-purple px-8 py-4 text-xl font-bold text-white hover:bg-purple-700"
              >
                Go to dashboard
              </button>
            </>
          ) : (
            <>
              <h1 className="font-montserrat text-5xl font-medium text-primary-brown 3xl:text-6xl 4xl:text-7xl">
                Select your plan
              </h1>
              <p className="text-primary-gray text-2xl 3xl:text-3xl 4xl:text-4xl font-medium mt-[2%]">
                There are multiple memberships you can choose from, select the one that best suits your interests.
              </p>
            </>
          )}
          
          <div className="mt-[5vh] mb-[5vh] bg-[#FED2AA] h-1"></div>

          <div className="grid w-full grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-9 md:max-w-[1000px]">
            <div className="flex flex-1 flex-col gap-6 rounded-xl bg-primary-skin p-6">
              <h1 className="font-montserrat text-2xl font-semibold text-primary-brown md:text-3xl">
                Selected plan
              </h1>

              <PlanCard plan={selectedPlan} />

              <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50 p-4 text-purple-950">
                <h3 className="font-bold">Membership dates to review</h3>
                <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-semibold text-purple-800">Starts</dt>
                    <dd className="font-bold">{formatMembershipDate(plannedStartDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-purple-800">
                      {selectedPlan.levelId === MembershipLevelId.MONTH ||
                      selectedPlan.levelId === MembershipLevelId.YEAR
                        ? "Next renew date"
                        : selectedPlan.levelId === MembershipLevelId.DAY
                          ? "Expiration date"
                          : "Access through"}
                    </dt>
                    <dd className="font-bold">
                      {projectedEndDate && Number(projectedEndDate.slice(0, 4)) >= 9999
                        ? "No scheduled end date"
                        : formatMembershipDate(projectedEndDate)}
                    </dd>
                  </div>
                </dl>
                {upgradePreviewError && (
                  <p role="alert" className="mt-2 text-sm font-semibold text-red-700">
                    {upgradePreviewError}
                  </p>
                )}
              </div>

              {membership?.status?.toLowerCase() === "active" &&
                membership?.nextRenewalAt &&
                parseMembershipDate(membership.nextRenewalAt) > new Date() && (
                  <div
                    role="alert"
                    className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950"
                  >
                    <h3 className="font-bold">Please note before confirming</h3>
                    <p className="mt-1 text-sm sm:text-base">
                      Changing plans ends your current membership on the day this change takes effect. Any unused time on your current plan will not be added to the new plan. No refunds.
                    </p>
                  </div>
                )}
              
              {couponVerified && couponFinalAmount !== null ? (
                <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-green-900">
                  <h3 className="font-semibold">Coupon applied</h3>
                  <p className="mt-1">
                    Discounted membership price: ${couponFinalAmount.toFixed(2)}
                    {selectedPlan?.period ? ` ${selectedPlan.period}` : ""}.
                  </p>
                </div>
              ) : membership && upgradePreview && upgradePreview.proration && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">Switch Summary</h3>
                  <div className="text-sm text-yellow-700 space-y-1">
                    <div>Proration credit: ${upgradePreview.proration.prorationCredit.toFixed(2)}</div>
                    <div>Switch charge: ${upgradePreview.proration.upgradeCharge.toFixed(2)}</div>
                    <div className="font-semibold">Net amount: ${upgradePreview.proration.netAmount.toFixed(2)}</div>
                    <div>Effective date: {formatMembershipDate(upgradePreview.effectiveDate)}</div>
                  </div>
                </div>
              )}

              {!switchSuccess && !switching && (!switchError || isScholarshipPlan) && (
                <div className="mt-4 flex w-full justify-end text-3xl gap-4 font-semibold">
                  <button
                    type="button"
                    disabled={isScholarshipPlan && !couponVerified}
                    className="w-auto rounded-full bg-primary-purple px-6 py-5 text-center text-white cursor-pointer hover:bg-purple-700"
                    onClick={handleSwitch}
                  >
                    {isScholarshipPlan
                      ? "Activate Scholarship"
                      : isBasicPlan
                        ? "Switch to Basic"
                        : "Confirm Plan Selection"}
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-5">
              <div className="flex flex-1 flex-col gap-5 rounded-xl bg-primary-skin p-6 h-full">
                <h2 className="font-montserrat text-2xl font-semibold text-primary-brown md:text-3xl">
                  {isScholarshipPlan
                    ? "Verify your scholarship code"
                    : isBasicPlan
                      ? "Basic membership"
                      : "Have a coupon code?"}
                </h2>
                <p className="text-lg text-primary-gray">
                  {isScholarshipPlan
                    ? "A valid scholarship code is required to activate this free membership. Enter the code provided to you, then verify it before continuing."
                    : isBasicPlan
                      ? "Basic is free and provides limited access. No payment method is needed."
                      : "Enter a coupon code for this plan to apply its discounted price. Coupons are optional."}
                </p>
                {!isBasicPlan && (
                  <>
                    <label htmlFor="membership-coupon-code" className="font-semibold text-primary-brown">
                      {isScholarshipPlan ? "Scholarship code" : "Coupon code"}
                    </label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="membership-coupon-code"
                    type="text"
                    value={couponCode}
                    disabled={switchSuccess}
                    onChange={(event) => {
                      setCouponCode(event.target.value);
                      setCouponVerified(false);
                      setCouponFinalAmount(null);
                      setCouponError(null);
                      setSwitchError(null);
                    }}
                    placeholder={isScholarshipPlan ? "Enter your scholarship code" : "Enter coupon code"}
                    className="min-w-0 flex-1 rounded-xl border border-[#D8C8B8] bg-white px-4 py-3 text-lg text-gray-900 outline-none focus:border-primary-purple focus:ring-2 focus:ring-primary-purple/20"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon || !couponCode.trim() || switchSuccess}
                    className="rounded-full bg-primary-purple px-6 py-3 font-bold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {validatingCoupon ? "Checking..." : couponVerified ? "Applied" : isScholarshipPlan ? "Verify code" : "Apply coupon"}
                  </button>
                    </div>
                  </>
                )}
                {!isBasicPlan && couponVerified && (
                  <p role="status" className="font-semibold text-green-700">
                    {isScholarshipPlan
                      ? "Code verified. Select “Activate Scholarship” to apply it to your membership."
                      : `Coupon applied. Membership price: $${(couponFinalAmount ?? 0).toFixed(2)}.`}
                  </p>
                )}
                {(couponError || (isScholarshipPlan && switchError)) && (
                  <p role="alert" className="font-semibold text-red-700">
                    {couponError || switchError}
                  </p>
                )}
              </div>
              {!isScholarshipPlan && !isBasicPlan && (
            <Payment
              mode="upgrade"
              membershipId={membership?.membershipId || ""}
              nextRenewalAt={membership?.nextRenewalAt}
              autoRenew={Boolean(membership?.autoRenew)}
              paymentMethodSummary={selectedPaymentMethod ? {
                brand: selectedPaymentMethod.paymentMethodType?.toLowerCase() === 'paypal' ? 'paypal' : selectedPaymentMethod.maskedDetails.brand,
                last4: selectedPaymentMethod.paymentMethodType?.toLowerCase() === 'paypal' ? 'paypal' : selectedPaymentMethod.maskedDetails.last4,
                expMonth: selectedPaymentMethod.paymentMethodType?.toLowerCase() === 'paypal' ? 0 : (selectedPaymentMethod.maskedDetails.expiryMonth ? parseInt(selectedPaymentMethod.maskedDetails.expiryMonth) : 0),
                expYear: selectedPaymentMethod.paymentMethodType?.toLowerCase() === 'paypal' ? 0 : (selectedPaymentMethod.maskedDetails.expiryYear ? parseInt(selectedPaymentMethod.maskedDetails.expiryYear) : 0)
              } : membership?.paymentMethodSummary?.brand?.toLowerCase() === "paypal"
                ? membership.paymentMethodSummary
                : undefined}
              selectedPaymentMethod={selectedPaymentMethod || undefined}
              selectedPlan={selectedPlan}
              buttons={paymentButtons}
              onEditClick={() => setShowPaymentMethodPopup(true)}
              errorMessage={switchError || undefined}
              transactionId={transactionId || undefined}
              onRetry={handleRetry}
            />
              )}
            </div>
          </div>
        </div>

        {/* Back Confirmation Popup */}
        <Popup
          isOpen={showBackConfirmationPopup}
          type={PopupType.CANCEL_SWITCH}
          primaryButton={{
            onClick: handleConfirmBack,
            text: "Go Back"
          }}
          secondaryButton={{
            onClick: handleCancelBack,
            text: "Continue with Transaction"
          }}
        />

        {!isScholarshipPlan && !isBasicPlan && (
          <PaymentMethodSelectionPopup
            isOpen={showPaymentMethodPopup}
            onClose={() => setShowPaymentMethodPopup(false)}
            paymentMethods={paymentMethods}
            selectedPaymentMethod={selectedPaymentMethod}
            onPaymentMethodSelect={handlePaymentMethodChange}
            onPaymentMethodAdded={handlePaymentMethodAdded}
          />
        )}

        {/* Scholarship Warning Popup */}
        <Popup
          isOpen={showScholarshipWarningPopup}
          type={PopupType.SWITCH_FROM_SCHOLARSHIP}
          primaryButton={{
            onClick: handleScholarshipWarningCancel,
            text: "Stay on Scholarship"
          }}
          secondaryButton={{
            onClick: handleScholarshipWarningConfirm,
            text: "Change Plan"
          }}
        />

        {/* Payment Receipt Modal */}
        {switchSuccess && showReceipt && !isScholarshipPlan && (
          <PaymentReceipt
            open={showReceipt}
            category="membership"
            title={`${selectedPlan?.planName || "Membership"} membership payment`}
            amount={
              amountPaid ?? (membership && upgradePreview?.proration
                ? upgradePreview.proration.netAmount
                : selectedPlan?.levelId === MembershipLevelId.YEAR
                  ? Number(selectedPlan.yearlyPrice || selectedPlan.price)
                  : selectedPlan?.price ?? null)
            }
            currency="USD"
            transactionId={transactionId}
            effectiveDate={effectiveDate}
            onClose={() => setShowReceipt(false)}
          />
        )}
      </div>
    </AuthorizedWrapper1>
  );
}