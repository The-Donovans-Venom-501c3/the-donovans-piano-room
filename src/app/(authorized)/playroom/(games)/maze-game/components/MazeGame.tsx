"use client";

import { useState } from "react";
import Image from "next/image";
import { type MazeCharacter } from "../mazeCharacters";
import MazeGameIntro from "./MazeGameIntro";
import MazeGameCharacterSelect from "./MazeGameCharacterSelect";
import MazeGameCharacterSelected from "./MazeGameCharacterSelected";

type MazeGameScreen = "intro" | "character-select" | "character-selected" | "difficulty-select" | "difficulty-selected" | "game-start";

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
      {screen === "character-selected" && character && (
        <MazeGameCharacterSelected
          character={character}
          onBack={() => setScreen("character-select")}
          onNext={() => setScreen("difficulty-select")}
        />
      )}
    </div>
  );
}
