import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { ClerkThemeProvider } from "@/components/clerk-theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Portuguese Flashcards - Master Portuguese Vocabulary",
  description: "Learn Portuguese vocabulary the smart way with custom flashcard decks, spaced repetition, and progress tracking. Start your language learning journey today!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${poppins.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ClerkThemeProvider
            afterSignInUrl="/dashboard"
            afterSignUpUrl="/dashboard"
          >
            {/* Header with auth buttons - only show on home page */}
            <SignedOut>
              <header className="flex justify-between items-center p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
                <Link href="/" className="text-xl font-semibold text-foreground">Portuguese Flashcards</Link>
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/pricing">Pricing</Link>
                  </Button>
                  <ThemeToggle />
                  <SignInButton mode="modal">
                    <Button variant="outline">
                      Sign In
                    </Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button>
                      Sign Up
                    </Button>
                  </SignUpButton>
                </div>
              </header>
            </SignedOut>
            <SignedIn>
              <header className="flex justify-between items-center p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
                <Link href="/" className="text-xl font-semibold text-foreground hover:text-primary transition-colors">Portuguese Flashcards</Link>
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/pricing">Pricing</Link>
                  </Button>
                  <ThemeToggle />
                  <UserButton 
                    appearance={{
                      elements: {
                        avatarBox: "w-8 h-8"
                      }
                    }}
                  />
                </div>
              </header>
            </SignedIn>
            {children}
          </ClerkThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
