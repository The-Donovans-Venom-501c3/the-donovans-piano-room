"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { formatTime, useGameTimer } from "@/utils/useGameTimer";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { type MazeCharacter, mazeCharacters } from "../mazeCharacters";

type MazeGameModal = "pause" | "exit" | "end" | null;

export default function MazeGamePlay({
  character,
  level,
  onTryAgain, // replays the same game
  onPlayAgain, // lets user select a new character
  onNextLevel,
  onExit,
}: {
  character: MazeCharacter;
  level: DifficultyLevel;
  onTryAgain: () => void;
  onPlayAgain: () => void;
  onNextLevel: () => void;
  onExit: () => void;
}) {
  const [modal, setModal] = useState<MazeGameModal>(null);
  const [timerSeconds] = useGameTimer(modal === null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  return (
    <>
      {/* Sits exactly over the maze image in MazeGame */}
      <div className="maze-game__maze-box">
        <div
          role="timer"
          className="maze-play__timer font-roboto"
        >
          <span className="sr-only">Time: </span>
          {formatTime(timerSeconds)}
        </div>

        <Image
          src="/games/playroom/maze-game/WholeNote.svg"
          alt="Whole note"
          width={37}
          height={37}
          className="maze-play__note maze-play__note--whole"
        />
        <Image
          src="/games/playroom/maze-game/QuarterNote.svg"
          alt="Quarter note"
          width={37}
          height={37}
          className="maze-play__note maze-play__note--quarter"
        />

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="maze-play__heading font-noto-sans"
        >
          Bring the missing whole note back to the village!
        </h2>
      </div>

      <Image
        src={info.src}
        alt=""
        width={info.width}
        height={info.height}
        className="maze-play__mascot"
      />
    </>
  );
}
