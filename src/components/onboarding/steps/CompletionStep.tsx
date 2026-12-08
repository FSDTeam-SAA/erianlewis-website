"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { useOnboardingStore, OnboardingStep } from "@/lib/stores/onboardingStore";

interface StepProps {
    stepConfig: OnboardingStep;
}

const errorMessage = (error: unknown) => {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof error.response === "object" &&
        error.response !== null &&
        "data" in error.response &&
        typeof error.response.data === "object" &&
        error.response.data !== null &&
        "message" in error.response.data
    ) {
        return String(error.response.data.message);
    }
    return "Registration failed. Please try again.";
};

// Last sign-up step. Accounts created here are always renter / buyer accounts.
export function CompletionStep({ stepConfig }: StepProps) {
    const { formData, goBack, authProvider, googleTempToken, reset } = useOnboardingStore();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const { title, subtitle, body } = stepConfig.content;

    const completeGoogleSignUp = async () => {
        const res = await api.post("/auth/register/complete-google", { tempToken: googleTempToken });
        const responseData = res.data?.data;

        if (responseData?.accessToken) {
            const result = await signIn("credentials", {
                accessToken: responseData.accessToken,
                refreshToken: responseData.refreshToken || "",
                email: formData.email || "",
                redirect: false,
                callbackUrl: "/account",
            });
            reset();
            if (!result?.error) {
                router.push(result?.url || "/account");
                return;
            }
        }

        toast.success("Google sign up completed successfully.");
        router.push("/sign-in");
    };

    const completeEmailSignUp = async () => {
        const phone = formData.phone ? `${formData.countryCode || "+1"} ${formData.phone}`.trim() : "";
        const email = formData.email || "";

        await api.post("/auth/register", {
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone,
            email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
        });

        if (typeof window !== "undefined" && email) {
            window.sessionStorage.setItem(
                `pending-verification:${email}`,
                JSON.stringify({ email, password: formData.password || "" })
            );
        }

        toast.success("Account created successfully. Please verify your email.");
        const query = new URLSearchParams({ email, mode: "verify", source: "onboarding" });
        router.push(`/verify-otp?${query.toString()}`);
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            if (authProvider === "google") await completeGoogleSignUp();
            else await completeEmailSignUp();
        } catch (error: unknown) {
            toast.error(errorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-[640px] animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="auth-card p-5 sm:p-6 md:p-8">
                <div className="mb-6">
                    <h2 className="mb-2 text-[22px] sm:text-[28px] font-semibold leading-[120%] text-[#202124]">{title}</h2>
                    <p className="text-[14px] leading-[150%] text-[#5f6368]">{subtitle}</p>
                    {body && <p className="mt-2 text-[13px] leading-[150%] text-[#7b8595]">{body}</p>}
                </div>

                <div className="mb-5 rounded-[16px] border border-[#e8edf3] bg-[#f8fafc] p-4 text-sm text-[#5f6368]">
                    {authProvider === "google"
                        ? "We will finish your Google sign up and take you to your account next."
                        : "We will create your account and send a code to your email to verify it."}
                </div>

                <div className="flex items-center justify-between gap-3">
                    {authProvider !== "google" ? (
                        <button
                            type="button"
                            onClick={goBack}
                            disabled={loading}
                            className="auth-button-secondary h-10 px-6"
                        >
                            Back
                        </button>
                    ) : <span />}
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="auth-button-primary h-10 px-6"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Completing...
                            </>
                        ) : (
                            "Complete"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
