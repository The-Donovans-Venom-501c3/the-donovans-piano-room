"use client";

import { useEffect, useRef, useId } from "react";
import Image from "next/image";
import LevelCard, { type DifficultyLevel } from "@/components/games/LevelCard";
import { mazeCharacters, type MazeCharacter } from "../mazeCharacters";

export default function MazeGameDifficultySelect({
  character,
  onSelect,
}: {
  character: MazeCharacter;
  onSelect: (level: DifficultyLevel) => void;
}) {
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  return (
    <div className="absolute inset-x-[6%] inset-y-[13.5%] flex flex-col items-center justify-center rounded-[16px] bg-white px-[4%] [&>*]:animate-fade-in motion-reduce:[&>*]:animate-none">
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="font-be-vietnam-pro text-[3.2rem] font-semibold tracking-[-0.02em] text-[#1C1A1A] focus:outline-none"
      >
        Select your <span className="text-[#E98427]">level difficulty</span>
      </h2>

      <div className="mt-[5.6rem] flex w-full items-end gap-[3.7rem]">
        <div className="flex flex-1 flex-col items-start">
          <div className="relative w-full rounded-[16px] bg-[#F8DCB0] px-[2.4rem] py-[2rem] text-[1.4rem] text-[#1C1A1A] font-noto-sans">
            <p>
              Hey Superstars! Get ready for musical fun. Identify the note on the staff and move to
              the next level, with less than three mistakes. Learn note basics and become a pro!
            </p>
            <p className="mt-[1.2rem] font-bold">Choose the level you want to play!</p>
            <span
              aria-hidden="true"
              className="absolute -bottom-[29px] left-[48%] h-[48px] w-[48px] bg-[#F8DCB0] [clip-path:polygon(0_0,100%_0,0_100%)]"
            />
          </div>
          <Image
            src={info.vibingSrc}
            alt=""
            width={info.vibingWidth}
            height={info.vibingHeight}
            className={`-ml-[1.2rem] mt-[1vh] h-auto ${info.vibingClassName}`}
          />
        </div>

        <ul
          role="list"
          aria-labelledby={headingId}
          className="flex flex-1 flex-col gap-[2rem]"
        >
          <li>
            <LevelCard
              level="easy"
              unlocked
              completed={false}
              onSelect={onSelect}
            />
          </li>
          <li>
            <LevelCard
              level="medium"
              unlocked={false}
              completed={false}
              lockedHint="Complete Easy to unlock"
              onSelect={onSelect}
            />
          </li>
          <li>
            <LevelCard
              level="hard"
              unlocked={false}
              completed={false}
              lockedHint="Complete Medium to unlock"
              onSelect={onSelect}
            />
          </li>
        </ul>
      </div>
    </div>
  );
}
