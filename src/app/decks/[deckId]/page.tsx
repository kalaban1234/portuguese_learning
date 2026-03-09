import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getDeckById } from "@/db/queries/deck-queries";
import { getCardsByDeckId } from "@/db/queries/card-queries";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { EditableCard } from "@/components/editable-card";
import { AddCardButton } from "@/components/add-card-button";
import { ArrowLeft } from "lucide-react";

const formatDate = (date: Date | null) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
};

type PageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function DeckPage({ params }: PageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { deckId } = await params;
  const deckIdNum = parseInt(deckId, 10);

  if (isNaN(deckIdNum)) {
    notFound();
  }

  const deck = await getDeckById(deckIdNum, userId);

  if (!deck) {
    notFound();
  }

  const cards = await getCardsByDeckId(deckIdNum);

  return (
    <section className="container mx-auto max-w-6xl space-y-8 py-10">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1" />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-3xl">{deck.name}</CardTitle>
            <CardDescription>{deck.description ?? "No description"}</CardDescription>
          </div>
          <div className="flex gap-2">
            <AddCardButton deckId={deckIdNum} />
            {cards.length > 0 ? (
              <Button size="lg" asChild>
                <Link href={`/decks/${deckIdNum}/study`}>Study</Link>
              </Button>
            ) : (
              <Button size="lg" type="button" disabled>
                Study
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {cards.length} card{cards.length !== 1 ? "s" : ""} · Updated{" "}
            {formatDate(deck.updatedAt)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cards</CardTitle>
          <CardDescription>
            {cards.length === 0
              ? "No cards in this deck yet. Add cards to start studying."
              : "Review and study your flashcards."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {cards.length === 0 ? (
            <Card className="border-dashed bg-muted/30">
              <CardHeader>
                <CardTitle>No cards yet</CardTitle>
                <CardDescription>
                  Add your first card to this deck to begin learning.
                </CardDescription>
                <div className="pt-4">
                  <AddCardButton deckId={deckIdNum} />
                </div>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
              {cards.map((card) => (
                <EditableCard key={card.id} card={card} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
