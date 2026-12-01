import type { PaymentMethod } from "@/interfaces/membershipInterface";

export async function getMembershipById({ memberId }: { memberId: string }) {
  try {
    if (!memberId) {
      throw new Error("Member ID is required.");
    }
    const response = await fetch(`/api/membership/${memberId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to retrieve membership details");
    }
    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while retrieving membership details",
    );
  }
}

export async function getUserMembership() {
  try {
    const response = await fetch("/api/membership/user", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type") || "";
    let data: any = null;
    if (contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    } else {
      try {
        const text = await response.text();
        data = text || null;
      } catch {
        data = null;
      }
    }

    if (response.ok) {
      return data;
    }
    if (response.status === 404 || response.status === 410) {
      return null;
    }
    if (response.status === 401) {
      throw new Error("Unauthorized");
    }

    const message =
      typeof data === "object" && data?.message
        ? data.message
        : "Failed to retrieve user membership details";
    throw new Error(message);
  } catch (error: any) {
    throw new Error(
      error.message ||
        "An error occurred while retrieving user membership details",
    );
  }
}

export async function validateCouponCode(
  memberId: string | number,
  email: string,
  couponCode: string,
) {
  try {
    const response = await fetch(`/api/membership/${memberId}/apply-coupon`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, couponCode }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(
        data.message || "Invalid discount code, please try again",
      );
    }
    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while applying coupon code",
    );
  }
}

export async function validateScholarshipCode(couponCode: string) {
  try {
    const response = await fetch(
      "/api/membership/user/scholarship/validate-code",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ couponCode }),
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data.message || "That scholarship code could not be verified.",
      );
    }
    return data;
  } catch (error: any) {
    throw new Error(
      error.message ||
        "An error occurred while verifying the scholarship code.",
    );
  }
}

export async function validateMembershipCouponCode(
  membershipId: string,
  couponCode: string,
) {
  try {
    const response = await fetch("/api/membership/user/coupon/validate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ membershipId, couponCode }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data.message || "That coupon could not be applied to this plan.",
      );
    }
    return data as { success: boolean; finalAmount: number; message?: string };
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while validating the coupon.",
    );
  }
}

export async function getPlanInfo(levelId: string) {
  try {
    if (!levelId) {
      throw new Error("levelId is required");
    }
    const response = await fetch(
      `/api/member-info/${encodeURIComponent(levelId)}/level`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      },
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to retrieve level details");
    }

    return {
      levelId: data.levelId,
      planName:
        data.levelId === "lvl_basic"
          ? "Basic"
          : data.levelId === "lvl_free"
            ? "Scholarship"
            : data.levelId === "lvl_month"
              ? "Monthly"
              : data.levelId === "lvl_year"
                ? "Yearly"
                : "Day Pass",
      name: data.name,
      price: data.price,
      period: data.period,
      benefits: data.basic_benefits,
      moreBenefits: data.additional_benefits,
      formattedPrice: data.price === 0 ? "FREE" : `$${data.price.toFixed(2)}`,
    };
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while retrieving level details",
    );
  }
}

export async function cancelUserMembership() {
  try {
    const response = await fetch("/api/membership/user/cancel", {
      method: "POST",
      credentials: "include",
    });
    let data: any = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    } else {
      try {
        const text = await response.text();
        data = text || null;
      } catch {
        data = null;
      }
    }
    if (!response.ok) {
      const message =
        typeof data === "object" && data?.message
          ? data.message
          : "Failed to cancel membership";
      throw new Error(message);
    }
    return data ?? {};
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while cancelling membership",
    );
  }
}

export async function toggleAutoRenew() {
  try {
    const response = await fetch("/api/membership/user/auto-renew", {
      method: "POST",
      credentials: "include",
    });
    let data: any = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    } else {
      try {
        const text = await response.text();
        data = text || null;
      } catch {
        data = null;
      }
    }
    if (!response.ok) {
      const message =
        typeof data === "object" && data?.message
          ? data.message
          : "Failed to update auto renew";
      throw new Error(message);
    }
    return data ?? {};
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while updating auto renew",
    );
  }
}

export async function getPaymentMethods() {
  try {
    const response = await fetch("/api/payment-methods", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to retrieve payment methods");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while retrieving payment methods",
    );
  }
}

/** Extract saved methods from supported API envelopes without requiring masked display metadata. */
export function normalizePaymentMethodsResponse(payload: any): PaymentMethod[] {
  const candidates = [
    payload,
    payload?.data,
    payload?.data?.data,
    payload?.paymentMethods,
    payload?.data?.paymentMethods,
  ];
  const methods = candidates.find(Array.isArray);
  if (!Array.isArray(methods)) return [];

  return methods.filter(
    (method: any) =>
      method &&
      typeof method.vaultTokenId === "string" &&
      method.vaultTokenId.length > 0 &&
      typeof method.paymentMethodType === "string",
  ) as PaymentMethod[];
}

export interface PayPalClientTokenResponse {
  clientToken: string;
  environment: "sandbox" | "live";
}

export interface CardSetupTokenResponse {
  vaultSetupTokenId: string;
  environment?: "sandbox" | "live";
}

export interface FinalizeCardPaymentTokenResponse {
  success?: boolean;
  message?: string;
  data?: PaymentMethod;
}

/** Browser-safe token used to initialize the PayPal v6 JavaScript SDK. */
export async function getPayPalClientToken(): Promise<PayPalClientTokenResponse> {
  try {
    const response = await fetch("/api/payment-methods/paypal/client-token", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Failed to initialize secure card entry");
    }
    const clientToken = data?.data?.clientToken || data?.clientToken;
    if (!clientToken) {
      throw new Error("PayPal did not return a client token");
    }
    return {
      clientToken,
      environment: data?.data?.environment || data?.environment || "sandbox",
    };
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while initializing secure card entry",
    );
  }
}

/** Creates an empty setup token that PayPal card fields securely populate. */
export async function createCardSetupToken(
  setAsDefault = false,
): Promise<CardSetupTokenResponse> {
  try {
    const response = await fetch("/api/payment-methods/card/setup-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ setAsDefault }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Failed to start secure card entry");
    }
    const vaultSetupTokenId =
      data?.data?.vaultSetupTokenId || data?.vaultSetupTokenId;
    if (!vaultSetupTokenId) {
      throw new Error("PayPal did not return a card setup token");
    }
    return {
      vaultSetupTokenId,
      environment: data?.data?.environment || data?.environment,
    };
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while starting secure card entry",
    );
  }
}

/** Exchanges an approved setup token for a saved payment token. */
export async function finalizeCardPaymentToken(payload: {
  vaultSetupTokenId: string;
  setAsDefault?: boolean;
}): Promise<FinalizeCardPaymentTokenResponse> {
  try {
    const response = await fetch("/api/payment-methods/card/payment-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Failed to save the card");
    }
    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while saving the card",
    );
  }
}

export interface SignupCardResult {
  signupVaultTokenId: string;
  paymentMethodType: "card";
  last4?: string;
  brand?: string;
  expiryMonth?: string;
  expiryYear?: string;
}

/** SDK token for the signup card form (no session exists yet). */
export async function getSignupPayPalClientToken(
  email: string,
): Promise<PayPalClientTokenResponse> {
  try {
    const response = await fetch(
      `/api/auth/signup/paypal/client-token?email=${encodeURIComponent(email)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Failed to initialize secure card entry");
    }
    const clientToken = data?.data?.clientToken || data?.clientToken;
    if (!clientToken) {
      throw new Error("PayPal did not return a client token");
    }
    return {
      clientToken,
      environment: data?.data?.environment || data?.environment || "sandbox",
    };
  } catch (error: any) {
    throw new Error(
      error.message ||
        "An error occurred while initializing secure card entry",
    );
  }
}

export async function createSignupCardSetupToken(
  email: string,
): Promise<CardSetupTokenResponse> {
  try {
    const response = await fetch("/api/auth/signup/card/setup-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Failed to start secure card entry");
    }
    const vaultSetupTokenId =
      data?.data?.vaultSetupTokenId || data?.vaultSetupTokenId;
    if (!vaultSetupTokenId) {
      throw new Error("PayPal did not return a card setup token");
    }
    return {
      vaultSetupTokenId,
      environment: data?.data?.environment || data?.environment,
    };
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while starting secure card entry",
    );
  }
}

export async function finalizeSignupCardPaymentToken(
  email: string,
  vaultSetupTokenId: string,
): Promise<{ data?: SignupCardResult; message?: string }> {
  try {
    const response = await fetch("/api/auth/signup/card/payment-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, vaultSetupTokenId }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Failed to save the card");
    }
    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while saving the card",
    );
  }
}

export interface NewPaymentMethodPayload {
  paymentMethodType: "card" | "paypal";
  cardholderName?: string;
  brand?: string;
  last4?: string;
  expiryMonth?: string;
  expiryYear?: string;
  billingZip?: string;
  paypalEmail?: string;
  vaultTokenId?: string;
  setAsDefault?: boolean;
}

export async function addPaymentMethod(payload: NewPaymentMethodPayload) {
  try {
    const response = await fetch("/api/payment-methods", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    // Some backend error branches historically returned HTTP 200 with
    // { success: false }, so check both the status and the body.
    if (!response.ok || data?.success === false) {
      const error: any = new Error(
        data.message || "Failed to add payment method"
      );
      error.status = response.status;
      error.alreadyExists = !!data?.alreadyExists;
      error.vaultTokenId = data?.vaultTokenId;
      throw error;
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while adding the payment method",
    );
  }
}

export async function removePaymentMethod(vaultTokenId: string) {
  try {
    const response = await fetch(
      `/api/payment-methods/${encodeURIComponent(vaultTokenId)}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      },
    );

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json().catch(() => ({}))
      : {};
    if (!response.ok) {
      throw new Error(data.message || "Failed to remove payment method");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while removing the payment method",
    );
  }
}

export async function setDefaultPaymentMethod(vaultTokenId: string) {
  try {
    const response = await fetch(
      `/api/payment-methods/${encodeURIComponent(vaultTokenId)}/default`,
      {
        method: "PATCH",
        credentials: "include",
      },
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data?.success === false) {
      throw new Error(data.message || "Failed to set default payment method");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message ||
        "An error occurred while setting the default payment method",
    );
  }
}

export async function previewMembershipUpgrade(newMembershipId: string) {
  try {
    const response = await fetch("/api/membership/user/upgrade/preview", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ newMembershipId }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to preview membership upgrade");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while previewing membership upgrade",
    );
  }
}

export async function requestMembershipUpgrade(
  newMembershipId: string,
  vaultTokenId?: string,
  prorationPreference: "immediate" | "next_cycle" = "immediate",
  couponCode?: string,
) {
  try {
    const response = await fetch("/api/membership/user/upgrade/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        newMembershipId,
        vaultTokenId,
        prorationPreference,
        couponCode,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to request membership upgrade");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while requesting membership upgrade",
    );
  }
}

export async function getUpgradeStatus() {
  try {
    const response = await fetch("/api/membership/user/upgrade/status", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to get upgrade status");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while getting upgrade status",
    );
  }
}

export async function reactivateMembership(
  membershipId: string,
  vaultTokenId: string,
) {
  try {
    const response = await fetch("/api/membership/user/reactivate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        membershipId,
        vaultTokenId,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to reactivate membership");
    }

    return data;
  } catch (error: any) {
    throw new Error(
      error.message || "An error occurred while reactivating membership",
    );
  }
}
