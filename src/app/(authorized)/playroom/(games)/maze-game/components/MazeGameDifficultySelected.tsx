"use client";

import { useId } from "react";
import Image from "next/image";
import { useModalDialog } from "@/utils/useModalDialog";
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
  const dialogRef = useModalDialog();
  const titleId = useId();
  const storyId = useId();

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
      className="maze-level-dialog"
    >
      <div className="maze-level-dialog__content">
        <Image
          src={info.vibingSrc}
          alt=""
          width={info.vibingWidth}
          height={info.vibingHeight}
          className={`maze-vibing maze-vibing--${info.id}`}
        />

        <h2
          id={titleId}
          className="maze-level-dialog__title font-fredoka"
        >
          {levelName}: Level 1
        </h2>

        <p id={storyId} className="maze-level-dialog__story font-noto-sans">
          Oh no! The other village has no music! Can you bring them the <strong>whole note?</strong>
        </p>

        <button
          type="button"
          onClick={onGotIt}
          className="maze-level-dialog__button font-noto-sans"
        >
          Got it!
        </button>
      </div>
    </dialog>
  );
}
