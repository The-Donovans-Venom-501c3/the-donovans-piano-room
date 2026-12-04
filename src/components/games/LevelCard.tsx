"use client";

import { useId } from "react";
import Image from "next/image";
import type { HighScore } from "@/app/games/types";

export type DifficultyLevel = "easy" | "medium" | "hard";

type LevelStatus = "unlocked" | "completed" | "locked";

const statusIcons: Record<LevelStatus, {
  src: string;
  alt: string;
  width: number;
  height: number;
}> = {
  completed: {
    src: "/games/Played Level.svg",
    alt: "Completed",
    width: 53,
    height: 59,
  },
  unlocked: {
    src: "/games/Gold Padlock.svg",
    alt: "Unlocked",
    width: 53,
    height: 70,
  },
  locked: {
    src: "/games/Grey padlock.svg",
    alt: "Locked",
    width: 53,
    height: 70,
  },
};

const statusClassNames: Record<LevelStatus, string> = {
  unlocked:
    "cursor-pointer border-[3px] border-[#F0D454] bg-[#FAF5C7] shadow-[0_7px_0_0_#F0D454] hover:border-[#E2BD44] hover:bg-[#F4E89D] hover:shadow-[0_7px_0_0_#E2BD44] active:translate-y-[6px] active:border-[#E2BD44] active:bg-[#F4E89D] active:shadow-[0_1px_0_0_#E2BD44]",
  completed:
    "cursor-pointer border-[3px] border-[#A5D1A4] bg-[#E5F3E5] shadow-[0_7px_0_0_#A5D1A4] hover:border-[#84B27A] hover:bg-[#D2E5CE] hover:shadow-[0_7px_0_0_#84B27A] active:translate-y-[6px] active:border-[#84B27A] active:bg-[#D2E5CE] active:shadow-[0_1px_0_0_#84B27A]",
  locked:
    "cursor-not-allowed bg-[#F0EEEE] active:translate-y-0 active:bg-[#F0EEEE] active:shadow-none",
};

export interface LevelCardProps {
  level: DifficultyLevel;
  record?: HighScore;
  unlocked: boolean;
  completed: boolean;
  lockedHint?: string;
  onSelect: (level: DifficultyLevel) => void;
}

export default function LevelCard({
  level,
  record,
  unlocked,
  completed,
  lockedHint,
  onSelect,
}: LevelCardProps) {
  const hintId = useId();
  const title = level.charAt(0).toUpperCase() + level.slice(1);
  const status: LevelStatus = completed ? "completed" : unlocked ? "unlocked" : "locked";
  const icon = statusIcons[status];
  const showHint = !unlocked && lockedHint;

  return (
    <button
      type="button"
      onClick={unlocked ? () => onSelect(level) : undefined}
      aria-disabled={!unlocked}
      aria-describedby={showHint ? hintId : undefined}
      title={showHint ? lockedHint : undefined}
      className={`flex min-h-[113px] w-full items-center justify-between rounded-[17px] px-[2rem] py-[1.5rem] text-left text-[#564E4E] transition-[transform,box-shadow,background-color,border-color] duration-150 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F219E] motion-reduce:transition-none ${statusClassNames[status]}`}
    >
      <span className="flex flex-col justify-center">
        <span className="text-[2.322rem] font-bold">{title}</span>
        {record && (
          <span className={`mt-[0.435rem] flex items-baseline gap-x-[0.3rem] ${completed ? "text-[#76B474]" : ""}`}>
            <span className="text-[1.596rem] font-semibold tracking-[-0.01em]">Your Highest Score:</span>
            <span className="text-[2.032rem] font-bold">{record.score}</span>
          </span>
        )}
      </span>
      <Image
        src={icon.src}
        alt={icon.alt}
        width={icon.width}
        height={icon.height}
      />
      {showHint && (
        <span id={hintId} className="sr-only">
          {lockedHint}
        </span>
      )}
    </button>
  );
}
