"use client";

import { useState } from "react";
import Image from "next/image";
import MazeGameIntro from "./MazeGameIntro";
import MazeGameCharacterSelect, { type MazeCharacter } from "./MazeGameCharacterSelect";

type MazeGameScreen = "intro" | "character-select" | "character-selected" | "difficulty-select";

export default function MazeGame() {
  const [screen, setScreen] = useState<MazeGameScreen>("intro");
  const [character, setCharacter] = useState<MazeCharacter | null>(null);

  return (
    <div className="relative h-full w-full">
      <h1 className="sr-only">Maze Game</h1>

      <Image
        src="/games/playroom/mazeGameBg.svg"
        alt=""
        fill
        priority
        className="object-cover object-bottom"
      />

      {screen === "intro" && (
        <MazeGameIntro onPlay={() => setScreen("character-select")} />
      )}
      {screen === "character-select" && (
        <MazeGameCharacterSelect
          onSelect={(chosen) => {
            setCharacter(chosen);
            setScreen("character-selected");
          }}
        />
      )}
    </div>
  );
}
