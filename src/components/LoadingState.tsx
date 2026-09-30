import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  submessage?: string;
}

export function LoadingState({ message = "Loading...", submessage }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 animate-fade-in">
      <Loader2 className="w-8 h-8 text-purple animate-spin mb-4" />
      <p className="font-body text-charcoal font-500 text-sm">{message}</p>
      {submessage && <p className="font-body text-charcoal-muted text-xs mt-1">{submessage}</p>}
    </div>
  );
}

interface ProcessingStateProps {
  steps: string[];
  currentStep: number;
}

export function ProcessingState({ steps, currentStep }: ProcessingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 animate-fade-in">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-purple-lighter" />
        <div className="absolute inset-0 rounded-full border-4 border-purple border-t-transparent animate-spin-slow" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-heading font-700 text-purple text-lg">{currentStep + 1}</span>
        </div>
      </div>
      <div className="space-y-2 w-full max-w-xs">
        {steps.map((step, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 text-sm font-body transition-all ${
              i < currentStep ? "text-charcoal-muted" :
              i === currentStep ? "text-purple font-500" :
              "text-charcoal-muted/50"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                i < currentStep ? "bg-green-100" :
                i === currentStep ? "bg-purple-lighter animate-pulse-soft" :
                "bg-charcoal/5"
              }`}
            >
              {i < currentStep && <span className="text-green-600 text-xs">✓</span>}
              {i === currentStep && <div className="w-2 h-2 bg-purple rounded-full animate-pulse" />}
            </div>
            <span>{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
