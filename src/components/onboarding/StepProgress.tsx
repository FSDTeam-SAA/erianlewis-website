"use client";

import { OnboardingStep } from "@/lib/stores/onboardingStore";
import { Check } from "lucide-react";

interface StepProgressProps {
    activeSteps: OnboardingStep[];
    currentIndex: number;
}

export function StepProgress({ activeSteps, currentIndex }: StepProgressProps) {
    if (!activeSteps || activeSteps.length < 2) return null;

    const progress = currentIndex / (activeSteps.length - 1);

    return (
        <div className="mb-6 sm:mb-8 flex w-full items-center justify-center">
            <div className="relative flex w-full max-w-[630px] items-center justify-between px-7">
                <div className="absolute left-8 right-8 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/55" />
                <div
                    className="absolute left-8 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white transition-all duration-300"
                    style={{ width: `calc((100% - 4rem) * ${progress})` }}
                />

                {activeSteps.map((step, index) => {
                    const isCompleted = index < currentIndex;
                    const isCurrent = index === currentIndex;

                    return (
                        <div key={step.key} className="relative z-10 flex items-center justify-center">
                            <div
                                aria-label={`Step ${index + 1}: ${step.name}`}
                                aria-current={isCurrent ? "step" : undefined}
                                className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full text-[15px] font-semibold transition-all duration-300 shadow-sm ${isCompleted || isCurrent
                                    ? "bg-white text-[#202124]"
                                    : "bg-white/30 text-white backdrop-blur-sm"
                                    }`}
                            >
                                {isCompleted ? <Check size={20} strokeWidth={2.5} className="text-[#202124]" /> : (index + 1)}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
