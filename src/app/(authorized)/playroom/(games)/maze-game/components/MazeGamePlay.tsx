"use client";

import { useState } from "react";
import { formatTime, useGameTimer } from "@/utils/useGameTimer";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { type MazeCharacter, mazeCharacters } from "../mazeCharacters";

type MazeGameModal = "pause" | "quit" | "end" | null;

export default function MazeGamePlay({
  character,
  level,
  onTryAgain, // replays the same game
  onPlayAgain, // lets user select a new character
  onNextLevel,
  onQuit,
}: {
  character: MazeCharacter;
  level: DifficultyLevel;
  onTryAgain: () => void;
  onPlayAgain: () => void;
  onNextLevel: () => void;
  onQuit: () => void;
}) {
  const [modal, setModal] = useState<MazeGameModal>(null);
  const [timerSeconds] = useGameTimer(modal === null);

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  return (
    <div>{formatTime(timerSeconds)}</div>
  );
}
