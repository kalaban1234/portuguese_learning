import { SignUpButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignUpButton mode="modal">
        <Button size="lg">Sign Up</Button>
      </SignUpButton>
    </div>
  );
}
