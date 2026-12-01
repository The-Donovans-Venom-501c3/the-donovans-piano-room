"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  createCardSetupToken,
  createSignupCardSetupToken,
  finalizeCardPaymentToken,
  finalizeSignupCardPaymentToken,
  getPayPalClientToken,
  getSignupPayPalClientToken,
  type SignupCardResult,
} from "@/lib/api/membershipService";
import type { PaymentMethod } from "@/interfaces/membershipInterface";

type PayPalEnvironment = "sandbox" | "live";

interface CardFieldsSaveSession {
  createCardFieldsComponent(options: {
    type: "number" | "expiry" | "cvv" | "name";
    placeholder?: string;
  }): HTMLElement;
  submit(
    vaultSetupTokenId: string,
  ): Promise<{ state: string; data?: { message?: string } }>;
}

interface PayPalV6Instance {
  findEligibleMethods(options?: {
    currencyCode?: string;
  }): Promise<{
    isEligible: (name: string) => boolean;
  }>;
  createCardFieldsSavePaymentSession(): CardFieldsSaveSession;
}

interface PayPalV6Namespace {
  createInstance(options: {
    clientToken: string;
    components: string[];
  }): Promise<PayPalV6Instance>;
}

declare global {
  interface Window {
    paypal?: PayPalV6Namespace;
    onPayPalWebSdkLoaded?: () => void;
  }
}

const PAYPAL_SDK_LOAD_TIMEOUT_MS = 20_000;

let paypalSdkPromise: Promise<PayPalV6Namespace> | null = null;
let paypalSdkEnvironment: PayPalEnvironment | null = null;

function paypalSdkUrl(environment: PayPalEnvironment): string {
  return environment === "sandbox"
    ? "https://www.sandbox.paypal.com/web-sdk/v6/core"
    : "https://www.paypal.com/web-sdk/v6/core";
}

function loadPayPalV6Sdk(environment: PayPalEnvironment) {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PayPal SDK can only load in the browser"));
  }
  if (window.paypal?.createInstance) {
    return Promise.resolve(window.paypal);
  }
  if (paypalSdkPromise && paypalSdkEnvironment === environment) {
    return paypalSdkPromise;
  }

  // A previous attempt may have failed after appending the script. Remove it
  // so a retry actually loads a fresh script and can fire load/error again.
  if (paypalSdkPromise) {
    paypalSdkPromise = null;
    paypalSdkEnvironment = null;
  }

  paypalSdkEnvironment = environment;
  paypalSdkPromise = new Promise<PayPalV6Namespace>((resolve, reject) => {
    let settled = false;
    const previousCallback = window.onPayPalWebSdkLoaded;
    const expectedSrc = paypalSdkUrl(environment);

    const settle = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      window.onPayPalWebSdkLoaded = previousCallback;
    };

    const succeed = () => {
      if (settled) return;
      settle();
      if (window.paypal?.createInstance) {
        resolve(window.paypal);
        return;
      }
      paypalSdkPromise = null;
      paypalSdkEnvironment = null;
      reject(new Error("PayPal SDK loaded without an instance factory"));
    };

    const fail = (error: Error) => {
      if (settled) return;
      settle();
      document.getElementById("paypal-v6-core-sdk")?.remove();
      paypalSdkPromise = null;
      paypalSdkEnvironment = null;
      reject(error);
    };

    const timeout = setTimeout(() => {
      fail(
        new Error(
          "PayPal secure card fields took too long to load. Please try again.",
        ),
      );
    }, PAYPAL_SDK_LOAD_TIMEOUT_MS);

    window.onPayPalWebSdkLoaded = succeed;

    let script = document.getElementById(
      "paypal-v6-core-sdk",
    ) as HTMLScriptElement | null;

    if (script && script.src !== expectedSrc) {
      script.remove();
      script = null;
    }

    const attachListeners = (element: HTMLScriptElement) => {
      element.addEventListener(
        "load",
        () => {
          if (window.paypal?.createInstance) {
            succeed();
          } else {
            fail(new Error("PayPal SDK loaded without an instance factory"));
          }
        },
        { once: true },
      );
      element.addEventListener(
        "error",
        () => fail(new Error("Failed to load the PayPal payment form")),
        { once: true },
      );
    };

    if (!script) {
      script = document.createElement("script");
      script.id = "paypal-v6-core-sdk";
      script.async = true;
      script.src = expectedSrc;
      attachListeners(script);
      document.head.appendChild(script);
    } else {
      attachListeners(script);
    }
  });

  return paypalSdkPromise;
}

interface PayPalCardVaultDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (method: PaymentMethod) => void | Promise<void>;
  onSignupSuccess?: (card: SignupCardResult) => void | Promise<void>;
  setAsDefault?: boolean;
  /** When set, uses the signup-scoped endpoints (no session exists yet). */
  signupEmail?: string;
}

type DialogStatus = "loading" | "ready" | "submitting" | "unsupported";

export default function PayPalCardVaultDialog({
  open,
  onClose,
  onSuccess,
  onSignupSuccess,
  setAsDefault = false,
  signupEmail,
}: PayPalCardVaultDialogProps) {
  const numberContainerRef = useRef<HTMLDivElement | null>(null);
  const expiryContainerRef = useRef<HTMLDivElement | null>(null);
  const cvvContainerRef = useRef<HTMLDivElement | null>(null);
  const nameContainerRef = useRef<HTMLDivElement | null>(null);
  const saveSessionRef = useRef<CardFieldsSaveSession | null>(null);

  const [status, setStatus] = useState<DialogStatus>("loading");
  const [loadingStep, setLoadingStep] = useState(
    "Requesting secure card session...",
  );
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    const containers = {
      number: numberContainerRef.current,
      expiry: expiryContainerRef.current,
      cvv: cvvContainerRef.current,
      name: nameContainerRef.current,
    };
    saveSessionRef.current = null;
    setStatus("loading");
    setLoadingStep("Requesting secure card session...");
    setError(null);

    const initialize = async () => {
      try {
        const { clientToken, environment } = signupEmail
          ? await getSignupPayPalClientToken(signupEmail)
          : await getPayPalClientToken();
        if (cancelled) return;

        setLoadingStep("Loading PayPal secure fields...");
        const sdk = await loadPayPalV6Sdk(environment);
        if (cancelled) return;

        setLoadingStep("Initializing secure card entry...");
        const instance = await sdk.createInstance({
          clientToken,
          components: ["card-fields"],
        });

        setLoadingStep("Checking card availability...");
        const eligibleMethods = await instance.findEligibleMethods({
          currencyCode: "USD",
        });
        if (cancelled) return;

        if (!eligibleMethods.isEligible("advanced_cards")) {
          setStatus("unsupported");
          setError(
            "Credit/debit card entry is not available for this account or region. You can link a PayPal account instead.",
          );
          return;
        }

        const session = instance.createCardFieldsSavePaymentSession();
        saveSessionRef.current = session;

        const fields: Array<[HTMLDivElement | null, () => HTMLElement]> = [
          [
            containers.number,
            () =>
              session.createCardFieldsComponent({
                type: "number",
                placeholder: "Card number",
              }),
          ],
          [
            containers.expiry,
            () =>
              session.createCardFieldsComponent({
                type: "expiry",
                placeholder: "MM/YY",
              }),
          ],
          [
            containers.cvv,
            () =>
              session.createCardFieldsComponent({
                type: "cvv",
                placeholder: "CVV",
              }),
          ],
          [
            containers.name,
            () =>
              session.createCardFieldsComponent({
                type: "name",
                placeholder: "Name on card",
              }),
          ],
        ];

        setLoadingStep("Preparing secure card fields...");
        for (const [container, createField] of fields) {
          if (!container || cancelled) continue;
          // PayPal card fields fill their parent container. The container is
          // always rendered (only hidden while loading), so the ref is valid
          // when the SDK finishes initializing.
          container.replaceChildren(createField());
        }

        if (!cancelled) setStatus("ready");
      } catch (initError: any) {
        if (cancelled) return;
        setStatus("unsupported");
        setError(
          initError?.message ||
            "Could not load the secure card form. Please try again.",
        );
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      saveSessionRef.current = null;
      for (const container of [
        containers.number,
        containers.expiry,
        containers.cvv,
        containers.name,
      ]) {
        container?.replaceChildren();
      }
    };
  }, [open, signupEmail, retryCount]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const session = saveSessionRef.current;
    if (!session || status !== "ready") return;

    setStatus("submitting");
    setError(null);

    try {
      const { vaultSetupTokenId } = signupEmail
        ? await createSignupCardSetupToken(signupEmail)
        : await createCardSetupToken(setAsDefault);
      const result = await session.submit(vaultSetupTokenId);

      if (result.state === "succeeded") {
        if (signupEmail) {
          if (!onSignupSuccess) {
            throw new Error("Signup card handler is missing");
          }
          const saved: any = await finalizeSignupCardPaymentToken(
            signupEmail,
            vaultSetupTokenId,
          );
          const card = (saved?.data?.card ??
            saved?.data?.data ??
            saved?.data ??
            saved?.result ??
            saved) as SignupCardResult | undefined;
          const signupVaultTokenId =
            card?.signupVaultTokenId ||
            (card as any)?.vaultTokenId ||
            (card as any)?.id ||
            saved?.signupVaultTokenId;
          if (!signupVaultTokenId) {
            console.error("Unexpected signup card finalize response:", saved);
            throw new Error("The card was saved but could not be displayed");
          }
          await onSignupSuccess({
            ...card,
            signupVaultTokenId,
          } as SignupCardResult);
          return;
        }

        if (!onSuccess) {
          throw new Error("Payment method handler is missing");
        }
        const saved: any = await finalizeCardPaymentToken({
          vaultSetupTokenId,
          setAsDefault,
        });
        const method = (saved?.data?.paymentMethod ??
          saved?.data?.card ??
          saved?.data?.data ??
          saved?.data ??
          saved?.result ??
          saved) as PaymentMethod | undefined;
        const vaultTokenId =
          method?.vaultTokenId ||
          (method as any)?.id ||
          saved?.vaultTokenId;
        if (!vaultTokenId) {
          console.error("Unexpected card finalize response:", saved);
          throw new Error("The card was saved but could not be displayed");
        }
        await onSuccess({ ...method, vaultTokenId } as PaymentMethod);
        return;
      }

      if (result.state === "canceled") {
        setError("Card verification was cancelled. No payment method was saved.");
      } else if (result.state === "failed") {
        setError(result.data?.message || "The card could not be verified.");
      } else {
        setError(
          result.data?.message ||
            "The card could not be saved at this time. Please try again.",
        );
      }
      setStatus("ready");
    } catch (submitError: any) {
      setError(
        submitError?.message || "Could not save the card. Please try again.",
      );
      setStatus("ready");
    }
  };

  if (!open) return null;

  const isBusy = status === "loading" || status === "submitting";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paypal-card-vault-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#FFF2E5] p-6 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="paypal-card-vault-title"
              className="text-2xl font-bold text-black sm:text-3xl"
            >
              Add a credit or debit card
            </h2>
            <p className="mt-2 text-sm font-medium text-primary-gray sm:text-base">
              Card details are entered in secure PayPal-hosted fields. Your full
              card number and security code never touch this site.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={status === "submitting"}
            className="shrink-0 text-gray-500 transition-colors hover:text-gray-700 disabled:opacity-50"
            aria-label="Close card form"
          >
            <Image src="/Close.svg" alt="Close" width={24} height={24} />
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="relative">
          {status === "loading" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-[#FFF2E5]/95 px-4 py-8 text-center">
              <p className="text-lg font-semibold text-primary-gray">
                {loadingStep}
              </p>
              <p className="mt-2 text-sm text-primary-gray">
                This can take a few seconds on first use.
              </p>
            </div>
          )}

          {status === "unsupported" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl bg-[#FFF2E5]/95 px-4 text-center">
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-primary-purple px-6 py-3 font-bold text-primary-purple hover:bg-white/60"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStatus("loading");
                    setLoadingStep("Retrying secure card fields...");
                    setRetryCount((count) => count + 1);
                  }}
                  className="rounded-full bg-primary-purple px-6 py-3 font-bold text-white hover:bg-[#601D86]"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            aria-hidden={status === "loading" || status === "unsupported"}
            className={`space-y-4 ${
              status === "loading" || status === "unsupported"
                ? "invisible"
                : ""
            }`}
          >
            <div>
              <label className="mb-1 block text-sm font-bold text-primary-brown">
                Card number
              </label>
              <div
                ref={numberContainerRef}
                className="h-12 w-full overflow-hidden rounded-xl border border-[#D9C4B2] bg-white"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-primary-brown">
                  Expiry
                </label>
                <div
                  ref={expiryContainerRef}
                  className="h-12 w-full overflow-hidden rounded-xl border border-[#D9C4B2] bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-primary-brown">
                  Security code
                </label>
                <div
                  ref={cvvContainerRef}
                  className="h-12 w-full overflow-hidden rounded-xl border border-[#D9C4B2] bg-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-primary-brown">
                Name on card
              </label>
              <div
                ref={nameContainerRef}
                className="h-12 w-full overflow-hidden rounded-xl border border-[#D9C4B2] bg-white"
              />
            </div>

            <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={status === "submitting"}
                className="rounded-full border border-primary-purple px-6 py-3 font-bold text-primary-purple transition-colors hover:bg-white/60 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-full bg-primary-purple px-8 py-3 font-bold text-white transition-colors hover:bg-[#601D86] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "submitting" ? "Saving card..." : "Save card"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
