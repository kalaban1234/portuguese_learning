import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignInButton mode="modal">
        <Button size="lg">Sign In</Button>
      </SignInButton>
    </div>
  );
}
