"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { formatTime, useGameTimer } from "@/utils/useGameTimer";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { type MazeCharacter, mazeCharacters } from "../mazeCharacters";
import { mazeBoxClassName } from "../mazeLayout";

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
      <div className={`${mazeBoxClassName} aspect-[658/482]`}>
        <div
          role="timer"
          className="absolute left-1/2 top-0 -translate-x-1/2 rounded-[16px] border-[3px] border-[#5E8C51] bg-[#BCD3AE] px-[4.8rem] py-[0.6rem] font-roboto text-[4rem] font-medium tabular-nums text-[#1C1A1A]"
        >
          <span className="sr-only">Time: </span>
          {formatTime(timerSeconds)}
        </div>

        <Image
          src="/games/playroom/maze-game/WholeNote.svg"
          alt="Whole note"
          width={37}
          height={37}
          className="absolute left-[24.8%] top-[28.4%] h-auto w-[4.8%]"
        />
        <Image
          src="/games/playroom/maze-game/QuarterNote.svg"
          alt="Quarter note"
          width={37}
          height={37}
          className="absolute left-[85.4%] top-[79.5%] h-auto w-[4.8%]"
        />

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="absolute left-1/2 top-full mt-[1.5rem] -translate-x-1/2 whitespace-nowrap rounded-[12px] border-[3px] border-[#E98427] bg-[#F8DCB0] px-[4.8rem] py-[1.2rem] font-noto-sans text-[2.2rem] font-semibold text-[#1C1A1A] focus:outline-none"
        >
          Bring the missing whole note back to the village!
        </h2>
      </div>

      <Image
        src={info.src}
        alt=""
        width={info.width}
        height={info.height}
        className="absolute bottom-[2.6%] right-[1.3%] h-auto w-[15.3%] -scale-x-100"
      />
    </>
  );
}
