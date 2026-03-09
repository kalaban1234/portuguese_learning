import { PricingTable } from "@clerk/nextjs";
import Link from "next/link";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FEATURES = [
  { name: "Up to 3 decks", free: true, plus: true },
  { name: "Unlimited decks", free: false, plus: true },
  { name: "Create & study flashcards", free: true, plus: true },
  { name: "Spaced repetition study", free: true, plus: true },
  { name: "AI flashcard generation", free: false, plus: true },
  { name: "Custom deck creation", free: true, plus: true },
] as const;

const FeatureIcon = ({ included }: { included: boolean }) =>
  included ? (
    <Check className="h-5 w-5 text-primary" />
  ) : (
    <X className="h-5 w-5 text-muted-foreground" />
  );

export default function PricingPage() {
  return (
    <section className="container mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Choose your plan</h1>
        <p className="text-muted-foreground">
          Unlock more decks and AI-powered flashcard generation with Plus.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plans & Pricing</CardTitle>
          <CardDescription>
            Select a plan below to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PricingTable />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
          <CardDescription>
            Compare what&apos;s included in each plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="pb-3 text-left font-medium">Feature</th>
                  <th className="pb-3 text-center font-medium">Free</th>
                  <th className="pb-3 text-center font-medium">Plus</th>
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((feature) => (
                  <tr key={feature.name} className="border-b last:border-0">
                    <td className="py-3">{feature.name}</td>
                    <td className="py-3 text-center">
                      <FeatureIcon included={feature.free} />
                    </td>
                    <td className="py-3 text-center">
                      <FeatureIcon included={feature.plus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button variant="outline" asChild>
          <Link href="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    </section>
  );
}
