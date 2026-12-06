"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { mazeCharacters, type MazeCharacter } from "../mazeCharacters";

export default function MazeGameDifficultySelected({
  character,
  level,
  onGotIt,
}: {
  character: MazeCharacter;
  level: DifficultyLevel;
  onGotIt: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const storyId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  const levelName = level.charAt(0).toUpperCase() + level.slice(1);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={storyId}
      onCancel={(event) => {
        event.preventDefault();
        onGotIt();
      }}
      className="m-auto w-[56vw] max-w-none rounded-[32px] border-none bg-white px-[4rem] py-[4rem] backdrop:bg-black/20"
    >
      <div className="flex flex-col items-center text-center">
        <Image
          src={info.vibingSrc}
          alt=""
          width={info.vibingWidth}
          height={info.vibingHeight}
          className={`h-auto ${info.vibingClassName}`}
        />

        <h2
          id={titleId}
          className="mt-[4rem] font-fredoka text-[2.4rem] font-semibold tracking-[-0.6px] text-[#1C1A1A]"
        >
          {levelName}: Level 1
        </h2>

        <p id={storyId} className="mt-[1.6rem] max-w-[50rem] font-noto-sans text-[1.6rem] tracking-[-0.02em] text-[#1C1A1A]">
          Oh no! The other village has no music! Can you bring them the <strong>whole note?</strong>
        </p>

        <button
          type="button"
          onClick={onGotIt}
          className="mt-[3rem] h-[4.2rem] w-[48%] rounded-[10px] bg-[#6F219E] font-noto-sans text-[1.6rem] text-white shadow-[0_5px_0_0_#420763] transition-colors duration-200 hover:bg-[#5C1A85] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#6F219E] active:translate-y-[4px] active:bg-[#5C1A85] active:shadow-[0_1px_0_0_#420763] motion-reduce:transition-none"
        >
          Got it!
        </button>
      </div>
    </dialog>
  );
}
