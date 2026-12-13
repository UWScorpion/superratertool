"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface StatusBannerProps {
  status: { type: "success" | "error"; message: string } | null;
  onDismiss: () => void;
}

const StatusBanner = ({ status, onDismiss }: StatusBannerProps) => {
  if (!status) return null;

  const isError = status.type === "error";
  return (
    <div
      role="status"
      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm shadow-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        )}
        <span className="font-medium">{status.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-4 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default StatusBanner;
