"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createDeck } from "@/lib/actions/deck-actions";
import { createDeckWithAI } from "@/lib/actions/ai-deck-actions";

const DIFFICULTY_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

type CreateMode = "manual" | "ai";

interface CreateDeckDialogProps {
  deckLimitReached?: boolean;
  canUseAI?: boolean;
}

export function CreateDeckDialog({
  deckLimitReached = false,
  canUseAI = false,
}: CreateDeckDialogProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<CreateMode>("manual");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [cardCount, setCardCount] = useState(10);
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<string>("A1");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setName("");
      setDescription("");
      setCardCount(10);
      setTopic("");
      setDifficulty("A1");
      setError(null);
      setMode("manual");
    }
    setOpen(next);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);

    const result = await createDeck({ name, description: description || undefined });

    setIsPending(false);

    if (result.success) {
      setOpen(false);
    } else {
      setError(result.error ?? "Failed to create deck");
    }
  };

  const handleAISubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);

    const result = await createDeckWithAI({
      name,
      cardCount,
      topic,
      difficulty: difficulty as "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
    });

    setIsPending(false);

    if (result.success) {
      setOpen(false);
    } else {
      setError(result.error ?? "Failed to create deck");
    }
  };

  if (deckLimitReached) {
    return (
      <Button size="lg" variant="secondary" asChild>
        <Link href="/pricing">
          Upgrade to Plus for unlimited decks
        </Link>
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="lg" variant="secondary" type="button">
          + Create New Deck
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Deck</DialogTitle>
          <DialogDescription>
            Create a deck manually or generate one with AI (Plus only).
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 py-2">
          <Button
            type="button"
            variant={mode === "manual" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setMode("manual");
              setError(null);
            }}
          >
            Create manually
          </Button>
          <Button
            type="button"
            variant={mode === "ai" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              if (canUseAI) {
                setMode("ai");
                setError(null);
              }
            }}
            disabled={!canUseAI}
            title={!canUseAI ? "Upgrade to Plus to use AI" : undefined}
          >
            Generate with AI
          </Button>
        </div>

        {mode === "manual" ? (
          <form onSubmit={handleManualSubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="deck-name">Deck name</Label>
                <Input
                  id="deck-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Portuguese Verbs"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deck-description">Description (optional)</Label>
                <Textarea
                  id="deck-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Common verbs for everyday conversation"
                  rows={2}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating…" : "Create Deck"}
              </Button>
            </DialogFooter>
          </form>
        ) : canUseAI ? (
          <form onSubmit={handleAISubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="deck-name">Deck name</Label>
                <Input
                  id="deck-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Portuguese Verbs"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="card-count">Number of cards</Label>
                <Input
                  id="card-count"
                  type="number"
                  min={1}
                  max={50}
                  value={cardCount}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    setCardCount(
                      isNaN(n) ? 10 : Math.min(50, Math.max(1, n))
                    );
                  }}
                  placeholder="10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="topic">Topic</Label>
                <Input
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Portuguese verbs, travel vocabulary"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty (CEFR)</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger id="difficulty">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTY_LEVELS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Generating…" : "Create Deck"}
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
