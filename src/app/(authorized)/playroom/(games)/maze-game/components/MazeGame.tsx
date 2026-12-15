"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { mazeBoxClassName } from "../mazeLayout";
import { type MazeCharacter } from "../mazeCharacters";
import MazeGameIntro from "./MazeGameIntro";
import MazeGameCharacterSelect from "./MazeGameCharacterSelect";
import MazeGameCharacterSelected from "./MazeGameCharacterSelected";
import MazeGameDifficultySelect from "./MazeGameDifficultySelect";
import MazeGameDifficultySelected from "./MazeGameDifficultySelected";
import MazeGamePlay from "./MazeGamePlay";

type MazeGameScreen =
  | "intro"
  | "character-select"
  | "character-selected"
  | "difficulty-select"
  | "difficulty-selected"
  | "game";

const nextLevel: Record<DifficultyLevel, DifficultyLevel | null> = {
  easy: "medium",
  medium: "hard",
  hard: null,
};

export default function MazeGame() {
  const [screen, setScreen] = useState<MazeGameScreen>("intro");
  const [character, setCharacter] = useState<MazeCharacter | null>(null);
  const [level, setLevel] = useState<DifficultyLevel | null>(null);
  // Changing the key remounts MazeGamePlay, restarting the level with fresh state
  const [gameKey, setGameKey] = useState(0);
  const router = useRouter();

  return (
    <div className="relative h-full w-full">
      <h1 className="sr-only">Maze Game</h1>

      <Image
        src="/games/playroom/maze-game/LandscapeBg.svg"
        alt=""
        fill
        priority
        className="object-cover object-bottom"
      />
      {screen === "intro" && (
        <Image
          src="/games/playroom/maze-game/IntroBg.svg"
          alt=""
          fill
          priority
          className="object-cover object-bottom"
        />
      )}
      {(screen === "difficulty-selected" || screen === "game") && (
        <Image
          src="/games/playroom/maze-game/MazeBg.svg"
          alt=""
          width={658}
          height={482}
          priority
          className={`${mazeBoxClassName} h-auto`}
        />
      )}

      {screen === "intro" && (
        <MazeGameIntro
          onPlay={() => setScreen("character-select")}
        />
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
          onGotIt={() => setScreen("game")}
        />
      )}
      {screen === "game" && character && level && (
        <MazeGamePlay
          key={gameKey}
          character={character}
          level={level}
          onTryAgain={() => setGameKey((prev) => prev + 1)}
          onPlayAgain={() => setScreen("character-select")}
          onNextLevel={() => {
            const next = nextLevel[level];
            if (!next) return setScreen("difficulty-select");
            setLevel(next);
            setScreen("difficulty-selected");
          }}
          onExit={() => router.push("/playroom")}
        />
      )}
    </div>
  );
}
