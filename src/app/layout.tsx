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
                <h1 className="text-xl font-semibold text-foreground">Portuguese Flashcards</h1>
                <div className="flex items-center gap-4">
                  <ThemeToggle />
                  <SignInButton mode="modal">
                    <button className="px-4 py-2 text-sm font-medium text-foreground bg-background border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 transition-colors">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </header>
            </SignedOut>
            <SignedIn>
              <header className="flex justify-between items-center p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
                <a href="/" className="text-xl font-semibold text-foreground hover:text-primary transition-colors">Portuguese Flashcards</a>
                <div className="flex items-center gap-4">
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
