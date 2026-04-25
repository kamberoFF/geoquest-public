import { ThemedToast, ToastType } from "@/components/toast";
import React, { createContext, useCallback, useContext, useState } from "react";
import { StyleSheet, View } from "react-native";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  hideToast: (id: number) => void;
  showSuccess: (message: string) => void;
  showWarning: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_TOASTS = 2;

let nextToastId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    setToasts((prev) => {
      const normalizedMessage = message.trim();
      if (!normalizedMessage) return prev;

      // allow repeated messages to queue, but keep bounded history.
      const next = [
        ...prev,
        { id: ++nextToastId, message: normalizedMessage, type },
      ];
      return next.slice(-10);
    });
  }, []);

  const hideToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showSuccess = useCallback(
    (message: string) => showToast(message, "success"),
    [showToast],
  );
  const showWarning = useCallback(
    (message: string) => showToast(message, "warning"),
    [showToast],
  );
  const showError = useCallback(
    (message: string) => showToast(message, "error"),
    [showToast],
  );
  const showInfo = useCallback(
    (message: string) => showToast(message, "info"),
    [showToast],
  );

  return React.createElement(
    ToastContext.Provider,
    {
      value: {
        showToast,
        hideToast,
        showSuccess,
        showWarning,
        showError,
        showInfo,
      },
    },
    children,
    toasts.length > 0 &&
      React.createElement(
        View,
        { style: StyleSheet.absoluteFill, pointerEvents: "box-none" },
        toasts.slice(0, MAX_TOASTS).map((toast, index) =>
          React.createElement(ThemedToast, {
            key: toast.id,
            message: toast.message,
            type: toast.type,
            onHide: () => {
              setToasts((prev) => prev.filter((item) => item.id !== toast.id));
            },
            indexOffset: index,
          }),
        ),
      ),
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
