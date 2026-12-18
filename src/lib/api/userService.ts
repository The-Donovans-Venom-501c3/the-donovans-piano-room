import { profileInterface, UserUpdateData } from "@/interfaces/profileInterface";
import { apiRequest } from "./api";

export const getUser = async (): Promise<{
    data: profileInterface | null;
    ok: boolean;
}> => {
    try {
        const data = await apiRequest<profileInterface>("/user/", {
            cache: "no-store",
        });
        return { data, ok: true };
    } catch {
        return { data: null, ok: false };
    }
};

export const updateUser = async (
    userData: UserUpdateData
): Promise<{ data: { message?: string } | null; ok: boolean }> => {
    try {
        const data = await apiRequest<{ message?: string }>("/user/", {
            method: "PUT",
            body: JSON.stringify(userData),
        });
        return { data, ok: true };
    } catch {
        return { data: null, ok: false };
    }
};
