"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, RotateCcw, Check, X, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

type CardRecord = {
  id: number;
  deckId: number;
  front: string;
  back: string;
};

type StudyInterfaceProps = {
  cards: CardRecord[];
  deckId: number;
  deckName: string;
};

export function StudyInterface({ cards, deckId, deckName }: StudyInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);

  const currentCard = cards[currentIndex];
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < cards.length - 1;

  const goToPrevious = useCallback(() => {
    if (hasPrevious) {
      setCurrentIndex((i) => i - 1);
      setIsFlipped(false);
    }
  }, [hasPrevious]);

  const goToNext = useCallback(() => {
    if (hasNext) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [hasNext]);

  const flip = useCallback(() => {
    setIsFlipped((f) => !f);
  }, []);

  const markCorrect = useCallback(() => {
    if (!isFlipped) return;
    setCorrectCount((c) => c + 1);
    if (hasNext) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [isFlipped, hasNext]);

  const markIncorrect = useCallback(() => {
    if (!isFlipped) return;
    setIncorrectCount((c) => c + 1);
    if (hasNext) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [isFlipped, hasNext]);

  const studyAgain = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setCorrectCount(0);
    setIncorrectCount(0);
  }, []);

  const answeredCount = correctCount + incorrectCount;
  const isSessionComplete = cards.length > 0 && answeredCount === cards.length;
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFlipped) {
        if (e.code === "Digit1" || e.key === "1" || e.key === "y" || e.key === "Y") {
          e.preventDefault();
          markCorrect();
          return;
        }
        if (e.code === "Digit2" || e.key === "2" || e.key === "n" || e.key === "N") {
          e.preventDefault();
          markIncorrect();
          return;
        }
      }
      switch (e.code) {
        case "ArrowLeft":
          e.preventDefault();
          goToPrevious();
          break;
        case "ArrowRight":
          e.preventDefault();
          goToNext();
          break;
        case "Space":
          e.preventDefault();
          flip();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToPrevious, goToNext, flip, isFlipped, markCorrect, markIncorrect]);

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <p className="text-muted-foreground">No cards in this deck to study.</p>
        <Link
          href={`/decks/${deckId}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Back to deck
        </Link>
      </div>
    );
  }

  if (isSessionComplete) {
    return (
      <Card className="flex flex-col items-center gap-8 rounded-xl border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-bold">Study Session Complete!</h2>
          <p className="text-muted-foreground">
            Great job studying {deckName}.
          </p>
        </div>
        <div className="flex w-full max-w-sm items-center justify-between gap-6">
          <div className="flex flex-col items-center gap-1">
            <span className="text-3xl font-bold text-green-600 dark:text-green-400">
              {correctCount}
            </span>
            <span className="text-sm text-muted-foreground">Correct</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-3xl font-bold text-red-600 dark:text-red-400">
              {incorrectCount}
            </span>
            <span className="text-sm text-muted-foreground">Incorrect</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-3xl font-bold">{accuracy}%</span>
            <span className="text-sm text-muted-foreground">Accuracy</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="lg"
            onClick={studyAgain}
            className="gap-2"
            aria-label="Study again"
          >
            <RotateCcw className="h-4 w-4" />
            Study Again
          </Button>
          <Link href={`/decks/${deckId}`}>
            <Button variant="secondary" size="lg" className="gap-2" aria-label="Back to deck">
              <ArrowLeft className="h-4 w-4" />
              Back to Deck
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/decks/${deckId}`}
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="Back to deck"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div className="flex flex-col items-center gap-0.5">
          <p className="text-sm text-muted-foreground">
            Card {currentIndex + 1} of {cards.length}
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="text-green-600 dark:text-green-400">{correctCount} correct</span>
            {" · "}
            <span className="text-red-600 dark:text-red-400">{incorrectCount} incorrect</span>
          </p>
        </div>
        <div className="w-9" />
      </div>

      <Progress
        value={cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0}
        className="h-2"
        aria-label={`Progress: card ${currentIndex + 1} of ${cards.length}`}
      />

      <div
        className="min-h-[280px] cursor-pointer select-none"
        onClick={flip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            flip();
          }
        }}
        aria-label={isFlipped ? "Click to show front" : "Click to show back"}
      >
        <Card className="flex h-full min-h-[280px] flex-col items-center justify-center p-8 transition-shadow hover:shadow-md">
          <p className="text-center text-lg">
            {isFlipped ? currentCard.back : currentCard.front}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            {isFlipped ? "Back" : "Front"} · Click or press Space to flip
          </p>
        </Card>
      </div>

      <div className="flex flex-col items-center gap-4">
        {isFlipped ? (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrevious}
              disabled={!hasPrevious}
              aria-label="Previous card"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="default"
              size="lg"
              onClick={markCorrect}
              className="gap-2 bg-green-600 hover:bg-green-700"
              aria-label="Mark correct"
            >
              <Check className="h-5 w-5" />
              Correct
            </Button>
            <Button
              variant="destructive"
              size="lg"
              onClick={markIncorrect}
              className="gap-2"
              aria-label="Mark incorrect"
            >
              <X className="h-5 w-5" />
              Incorrect
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={goToNext}
              disabled={!hasNext}
              aria-label="Next card"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrevious}
              disabled={!hasPrevious}
              aria-label="Previous card"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={flip}
              aria-label="Flip card"
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Flip
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={goToNext}
              disabled={!hasNext}
              aria-label="Next card"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {isFlipped
          ? "1 or Y = Correct · 2 or N = Incorrect · ← → Navigate"
          : "← Previous · Space Flip · Next →"}
      </p>
    </div>
  );
}
