"use client"

import { ClerkProvider } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { dark } from "@clerk/themes";

interface ClerkThemeProviderProps {
  children: React.ReactNode;
  afterSignInUrl?: string;
  afterSignUpUrl?: string;
}

export function ClerkThemeProvider({
  children,
  afterSignInUrl,
  afterSignUpUrl,
}: ClerkThemeProviderProps) {
  const { resolvedTheme } = useTheme();

  return (
    <ClerkProvider
      afterSignInUrl={afterSignInUrl}
      afterSignUpUrl={afterSignUpUrl}
      appearance={{
        baseTheme: resolvedTheme === "dark" ? dark : undefined,
        variables: {
          colorPrimary: resolvedTheme === "dark" ? "#ffffff" : "#000000",
          colorBackground: resolvedTheme === "dark" ? "#0a0a0a" : "#ffffff",
          colorInputBackground: resolvedTheme === "dark" ? "#1a1a1a" : "#ffffff",
          colorInputText: resolvedTheme === "dark" ? "#ffffff" : "#000000",
        },
        elements: {
          // Modal styling
          modalContent: {
            backgroundColor: resolvedTheme === "dark" ? "#0a0a0a" : "#ffffff",
            color: resolvedTheme === "dark" ? "#ffffff" : "#000000",
            border: resolvedTheme === "dark" ? "1px solid #333" : "1px solid #e5e5e5",
          },
          modalCloseButton: {
            color: resolvedTheme === "dark" ? "#ffffff" : "#000000",
          },
          // Card styling
          card: {
            backgroundColor: resolvedTheme === "dark" ? "#0a0a0a" : "#ffffff",
            border: resolvedTheme === "dark" ? "1px solid #333" : "1px solid #e5e5e5",
            boxShadow: resolvedTheme === "dark" 
              ? "0 4px 6px -1px rgba(0, 0, 0, 0.5)" 
              : "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
          },
          // Form elements
          formButtonPrimary: {
            backgroundColor: resolvedTheme === "dark" ? "#ffffff" : "#000000",
            color: resolvedTheme === "dark" ? "#000000" : "#ffffff",
            "&:hover": {
              backgroundColor: resolvedTheme === "dark" ? "#e5e5e5" : "#333",
            },
          },
          formFieldInput: {
            backgroundColor: resolvedTheme === "dark" ? "#1a1a1a" : "#ffffff",
            color: resolvedTheme === "dark" ? "#ffffff" : "#000000",
            border: resolvedTheme === "dark" ? "1px solid #333" : "1px solid #d1d5db",
            "&:focus": {
              borderColor: resolvedTheme === "dark" ? "#666" : "#3b82f6",
              boxShadow: resolvedTheme === "dark" 
                ? "0 0 0 1px #666" 
                : "0 0 0 1px #3b82f6",
            },
          },
          // Text and labels
          formFieldLabel: {
            color: resolvedTheme === "dark" ? "#ffffff" : "#374151",
          },
          identityPreviewText: {
            color: resolvedTheme === "dark" ? "#ffffff" : "#374151",
          },
          formHeaderTitle: {
            color: resolvedTheme === "dark" ? "#ffffff" : "#111827",
          },
          formHeaderSubtitle: {
            color: resolvedTheme === "dark" ? "#d1d5db" : "#6b7280",
          },
          // Links and secondary elements
          footerActionLink: {
            color: resolvedTheme === "dark" ? "#60a5fa" : "#3b82f6",
            "&:hover": {
              color: resolvedTheme === "dark" ? "#93c5fd" : "#1d4ed8",
            },
          },
          dividerLine: {
            backgroundColor: resolvedTheme === "dark" ? "#374151" : "#e5e7eb",
          },
          dividerText: {
            color: resolvedTheme === "dark" ? "#9ca3af" : "#6b7280",
          },
          // Social buttons
          socialButtonsBlockButton: {
            backgroundColor: resolvedTheme === "dark" ? "#1f2937" : "#f9fafb",
            color: resolvedTheme === "dark" ? "#ffffff" : "#374151",
            border: resolvedTheme === "dark" ? "1px solid #374151" : "1px solid #d1d5db",
            "&:hover": {
              backgroundColor: resolvedTheme === "dark" ? "#374151" : "#f3f4f6",
            },
          },
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
