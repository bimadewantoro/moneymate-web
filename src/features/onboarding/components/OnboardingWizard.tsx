"use client";

import { useState } from "react";
import { Step1Account } from "./Step1Account";
import { Step2Categories } from "./Step2Categories";
import { Step3PinSetup } from "./Step3PinSetup";
import { CatMascot } from "@/components/mascot/CatMascot";

export interface OnboardingData {
  account: {
    name: string;
    type: "bank" | "cash" | "e-wallet";
    initialBalance: number;
  } | null;
  selectedCategories: string[];
  pin: string | null;
}

interface OnboardingWizardProps {
  defaultCategories: Array<{
    name: string;
    type: "income" | "expense";
    color: string;
    icon: string;
  }>;
  onComplete: (data: OnboardingData) => Promise<void>;
}

export function OnboardingWizard({
  defaultCategories,
  onComplete,
}: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [data, setData] = useState<OnboardingData>({
    account: null,
    selectedCategories: defaultCategories.map((c) => c.name),
    pin: null,
  });

  const handleStep1Complete = (account: OnboardingData["account"]) => {
    setData((prev) => ({ ...prev, account }));
    setCurrentStep(2);
  };

  const handleStep2Complete = (selectedCategories: string[]) => {
    setData((prev) => ({ ...prev, selectedCategories }));
    setCurrentStep(3);
  };

  const handleStep3Complete = async (pin: string | null) => {
    const finalData = { ...data, pin };
    setData(finalData);
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      await onComplete(finalData);
    } catch (error) {
      console.error("Onboarding error:", error);
      setErrorMessage(error instanceof Error ? error.message : "We couldn't finish setting things up. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-5 flex items-center justify-center gap-3">
          <CatMascot size={72} mood={currentStep === 3 ? "proud" : "happy"} />
          <p className="max-w-xs rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">We’ll keep this simple. You can change everything later.</p>
        </div>
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  aria-current={step === currentStep ? "step" : undefined}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    step === currentStep
                      ? "brand-gradient text-white scale-110"
                      : step < currentStep
                      ? "bg-green-500 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {step < currentStep ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    step
                  )}
                </div>
                {step < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 rounded transition-colors ${
                      step < currentStep
                        ? "bg-green-500"
                        : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <h2 className="text-sm font-medium text-slate-500">
              Step {currentStep} of 3
            </h2>
          </div>
        </div>

        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          {currentStep === 1 && (
            <Step1Account
              initialData={data.account}
              onComplete={handleStep1Complete}
            />
          )}
          {currentStep === 2 && (
            <Step2Categories
              defaultCategories={defaultCategories}
              initialSelected={data.selectedCategories}
              onComplete={handleStep2Complete}
              onBack={handleBack}
            />
          )}
          {currentStep === 3 && (
            <Step3PinSetup
              onComplete={handleStep3Complete}
              onBack={handleBack}
              isSubmitting={isSubmitting}
            />
          )}
        </div>

        {errorMessage && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-800">{errorMessage}</p>
        )}

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-6">
          You can always change these settings later
        </p>
      </div>
    </div>
  );
}
