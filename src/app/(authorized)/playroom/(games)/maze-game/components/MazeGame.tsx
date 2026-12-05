"use client";

import { useState } from "react";
import Image from "next/image";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { type MazeCharacter } from "../mazeCharacters";
import MazeGameIntro from "./MazeGameIntro";
import MazeGameCharacterSelect from "./MazeGameCharacterSelect";
import MazeGameCharacterSelected from "./MazeGameCharacterSelected";
import MazeGameDifficultySelect from "./MazeGameDifficultySelect";
import MazeGameDifficultySelected from "./MazeGameDifficultySelected";

type MazeGameScreen =
  | "intro"
  | "character-select"
  | "character-selected"
  | "difficulty-select"
  | "difficulty-selected"
  | "game-start";

export default function MazeGame() {
  const [screen, setScreen] = useState<MazeGameScreen>("intro");
  const [character, setCharacter] = useState<MazeCharacter | null>(null);
  const [level, setLevel] = useState<DifficultyLevel | null>(null);

  return (
    <div className="relative h-full w-full">
      <h1 className="sr-only">Maze Game</h1>

      <Image
        src="/games/playroom/maze-game/Bg.svg"
        alt=""
        fill
        priority
        className="object-cover object-bottom"
      />
      {(screen === "difficulty-selected" || screen === "game-start") && (
        <Image
          src="/games/playroom/maze-game/MazeBg.svg"
          alt=""
          width={658}
          height={482}
          priority
          className="absolute left-[2.3%] top-[3.1%] h-auto w-[84.2%]"
        />
      )}

      {screen === "intro" && (
        <MazeGameIntro onPlay={() => setScreen("character-select")} />
      )}
      {screen === "character-select" && (
        <MazeGameCharacterSelect
          onSelect={(chosenChar) => {
            setCharacter(chosenChar);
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
      {screen === "difficulty-select" && character && (
        <MazeGameDifficultySelect
          character={character}
          onSelect={(chosenLevel) => {
            setLevel(chosenLevel);
            setScreen("difficulty-selected");
          }}
        />
      )}
      {screen === "difficulty-selected" && character && level && (
        <MazeGameDifficultySelected
          character={character}
          level={level}
          onGotIt={() => setScreen("game-start")}
        />
      )}
    </div>
  );
}
