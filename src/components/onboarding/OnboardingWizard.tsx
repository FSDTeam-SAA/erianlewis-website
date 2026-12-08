"use client";

import { useEffect, useMemo } from "react";
import { useOnboardingStore, OnboardingStep } from "@/lib/stores/onboardingStore";
import { StepProgress } from "./StepProgress";

import { PersonalInfoStep } from "./steps/PersonalInfoStep";
import { CompletionStep } from "./steps/CompletionStep";

// Sign-up is for renters / buyers only: personal information, then completion.
// Landlord, agency and agent profiles are created by the Alora team.
const RENTER_STEP_KEYS = ["personal_information", "completion"];

interface OnboardingWizardProps {
    allSteps: OnboardingStep[];
}

export function OnboardingWizard({ allSteps }: OnboardingWizardProps) {
    const {
        currentStepIndex,
        activeSteps,
        setActiveSteps,
        setCurrentStepIndex,
        authProvider,
    } = useOnboardingStore();

    const filteredSteps = useMemo(
        () =>
            allSteps.filter((step) => {
                if (!RENTER_STEP_KEYS.includes(step.key)) return false;
                // Google already gave us the personal details
                if (step.key === "personal_information" && authProvider === "google") return false;
                return true;
            }),
        [allSteps, authProvider]
    );

    useEffect(() => {
        const hasSameSteps =
            activeSteps.length === filteredSteps.length &&
            activeSteps.every((step, index) => step.key === filteredSteps[index]?.key);

        if (!hasSameSteps) {
            setActiveSteps(filteredSteps);
        }

        if (filteredSteps.length > 0 && currentStepIndex > filteredSteps.length - 1) {
            setCurrentStepIndex(filteredSteps.length - 1);
        }
    }, [activeSteps, filteredSteps, currentStepIndex, setActiveSteps, setCurrentStepIndex]);

    if (activeSteps.length === 0) return null;

    const currentStep = activeSteps[currentStepIndex];

    const renderStep = () => {
        if (!currentStep) return null;
        switch (currentStep.key) {
            case "personal_information":
                return <PersonalInfoStep stepConfig={currentStep} />;
            case "completion":
                return <CompletionStep stepConfig={currentStep} />;
            default:
                return null;
        }
    };

    return (
        <div className="w-full">
            <StepProgress activeSteps={activeSteps} currentIndex={currentStepIndex} />
            <div className="mt-6 sm:mt-8 transition-all ease-in-out duration-300">
                {renderStep()}
            </div>
        </div>
    );
}
