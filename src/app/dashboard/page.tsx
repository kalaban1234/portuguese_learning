import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
  getUserDecksWithStats,
  getDeckCountByUserId,
} from "@/db/queries/deck-queries";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CreateDeckDialog } from "@/components/create-deck-dialog";
import { DeleteDeckButton } from "@/components/delete-deck-button";

const formatDate = (date: Date | null) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
};

export default async function Dashboard() {
  const { userId, has } = await auth();

  if (!userId) {
    redirect("/");
  }

  const [decksWithStats, deckCount] = await Promise.all([
    getUserDecksWithStats(userId),
    getDeckCountByUserId(userId),
  ]);

  const deckLimitReached =
    !has({ feature: "unlimited_decks" }) && deckCount >= 3;

  const totalCards = decksWithStats.reduce(
    (sum, deck) => sum + deck.cardCount,
    0
  );

  const lastUpdatedDeckDate = decksWithStats.reduce<Date | null>(
    (latest, deck) => {
      if (!deck.updatedAt) {
        return latest;
      }
      if (!latest) {
        return deck.updatedAt;
      }
      return deck.updatedAt > latest ? deck.updatedAt : latest;
    },
    null
  );

  return (
    <section className="container mx-auto max-w-6xl space-y-8 py-10">
      <Card>
        <CardHeader className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-3xl">Dashboard</CardTitle>
            <CardDescription>
              Manage your flashcard decks and study progress.
            </CardDescription>
          </div>
          <CreateDeckDialog
            deckLimitReached={deckLimitReached}
            canUseAI={has({ feature: "ai_flashcard_generation" })}
          />
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Total Decks</CardDescription>
              <CardTitle className="text-2xl">
                {decksWithStats.length || 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Total Cards</CardDescription>
              <CardTitle className="text-2xl">{totalCards}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Last Updated</CardDescription>
              <CardTitle className="text-2xl">
                {formatDate(lastUpdatedDeckDate)}
              </CardTitle>
            </CardHeader>
          </Card>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Decks</CardTitle>
          <CardDescription>
            Review the decks you&apos;ve created and jump into a study session.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {decksWithStats.length === 0 ? (
            <Card className="border-dashed bg-muted/30">
              <CardHeader>
                <CardTitle>No decks yet</CardTitle>
                <CardDescription>
                  Start by creating your first deck to begin studying.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {decksWithStats.map((deck) => (
                <Link key={deck.id} href={`/decks/${deck.id}`}>
                  <Card className="transition-colors hover:bg-muted/50 cursor-pointer h-full">
                    <CardHeader>
                      <CardTitle className="text-xl">{deck.name}</CardTitle>
                      <CardDescription>{deck.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <p>{deck.cardCount} cards</p>
                      <p>Updated {formatDate(deck.updatedAt)}</p>
                      <p>Ready to study</p>
                    </CardContent>
                    <CardFooter className="flex items-center justify-between">
                      <DeleteDeckButton
                        deckId={deck.id}
                        deckName={deck.name}
                        cardCount={deck.cardCount}
                      />
                      <span className={cn(buttonVariants({ variant: "secondary" }))}>
                        Study
                      </span>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
