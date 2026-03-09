import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { getDeckById } from "@/db/queries/deck-queries";
import { getCardsByDeckId } from "@/db/queries/card-queries";
import { StudyInterface } from "@/components/study-interface";

type PageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function StudyPage({ params }: PageProps) {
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
    <section className="container mx-auto max-w-2xl space-y-8 py-10">
      <h1 className="text-center text-2xl font-semibold">{deck.name}</h1>
      <StudyInterface cards={cards} deckId={deckIdNum} deckName={deck.name} />
    </section>
  );
}
