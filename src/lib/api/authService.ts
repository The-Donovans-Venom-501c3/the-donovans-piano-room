import { UserUpdateData } from "@/interfaces/profileInterface";
import { apiBase, refreshSession } from "./api";
import {
    clearSessionExpiry,
    setSessionExpiryFromResponse,
} from "@/lib/auth/sessionExpiry";

interface ApiResponse<T = any> {
    data: T | null;
    ok: boolean;
    status: number;
    error?: string;
}

// ---------------------------------------------------------------------------
// 🔑 HELPER: Handles client-side API requests with auto-refresh on 401
// ---------------------------------------------------------------------------
const fetchWithAuth = async (url: string, options: RequestInit = {}): Promise<Response> => {
    let response = await fetch(url, {
        ...options,
        credentials: "include" // Always pass session cookies
    });

    // If access token expired (401), attempt to refresh and retry once. The
    // shared refresh helper de-duplicates concurrent refreshes so we never
    // rotate the refresh token twice for the same expired access token.
    if (response.status === 401) {
        const refreshRes = await refreshSession();
        if (refreshRes.ok) {
            response = await fetch(url, {
                ...options,
                credentials: "include"
            });
        }
    }

    return response;
};

// ---------------------------------------------------------------------------
// Auth Methods
// ---------------------------------------------------------------------------

export const signup = async (
    fullName: string,
    email: string,
    password: string
): Promise<ApiResponse> => {
    try {
        const trimmedName = fullName.trim();
        const response = await fetch("/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fullName: trimmedName, email, password })
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Signup Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const verify = async (email: string, otp: string): Promise<ApiResponse> => {
    try {
        const response = await fetch("/api/auth/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, otp })
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Verification Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const refreshOTP = async (email: string): Promise<ApiResponse> => {
    try {
        const response = await fetch("/api/auth/refresh-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Request Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const completeSignup = async (
    email: string,
    membershipId: string | number,
    paymentMethod?: {
        paymentMethodType: "paypal";
        paypalEmail?: string;
    }
): Promise<ApiResponse> => {
    try {
        const response = await fetch("/api/auth/complete-signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, membershipId, paymentMethod }),
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Complete Signup Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const login = async (
    email: string,
    password: string,
    rememberMe = false
): Promise<ApiResponse> => {
    try {
        const response = await fetch(`${apiBase.replace(/\/$/, "")}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, password, rememberMe })
        });
        const data = await response.json().catch(() => null);
        if (response.ok) setSessionExpiryFromResponse(data);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Login Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const logout = async (): Promise<ApiResponse> => {
    clearSessionExpiry();
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include"
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            return { data, ok: false, status: response.status, error: "Logout Failed" };
        }

        return { data, ok: true, status: response.status };
    } catch (error: any) {
        console.error("Logout Problem:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const forgotPassword = async (email: string): Promise<ApiResponse> => {
    try {
        const response = await fetch("/api/auth/forgot-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Forgot Password Request Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const resetPassword = async (
    passwordResetToken: string,
    newPassword: string
): Promise<ApiResponse> => {
    try {
        const response = await fetch("/api/auth/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ passwordResetToken, newPassword })
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (error: any) {
        console.error("Reset Password Failed:", error);
        return { data: null, ok: false, status: 500, error: error.message };
    }
};

export const refreshToken = async (): Promise<ApiResponse> => {
    const result = await refreshSession();
    if (result.error) {
        console.error("Token Refresh Failed:", result.error);
    }
    return { ...result, status: result.status || 500 };
};

// ---------------------------------------------------------------------------
// User Methods
// ---------------------------------------------------------------------------

export const getUser = async (): Promise<ApiResponse> => {
    try {
        const response = await fetchWithAuth('/api/user/', {
            method: "GET"
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (err: any) {
        console.error("Get User Failed:", err);
        return { data: null, ok: false, status: 500, error: err.message };
    }
};

export const updateUser = async (userData: UserUpdateData): Promise<ApiResponse> => {
    try {
        const response = await fetchWithAuth('/api/user/', {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        const data = await response.json().catch(() => null);
        return { data, ok: response.ok, status: response.status };
    } catch (err: any) {
        console.error("Update User Failed:", err);
        return { data: null, ok: false, status: 500, error: err.message };
    }
};