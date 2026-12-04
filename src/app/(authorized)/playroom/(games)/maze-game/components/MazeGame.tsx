"use client";

import { useState } from "react";
import Image from "next/image";
import MazeGameStart from "./MazeGameStart";
import MazeGameCharacterSelect, { type MazeCharacter } from "./MazeGameCharacterSelect";

type MazeGameScreen = "start" | "character-select" | "character-selected" | "difficulty-select";

export default function MazeGame() {
  const [screen, setScreen] = useState<MazeGameScreen>("start");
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

      {screen === "start" && (
        <MazeGameStart onPlay={() => setScreen("character-select")} />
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
