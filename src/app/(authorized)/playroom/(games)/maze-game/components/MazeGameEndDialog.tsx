"use client";

import { useId } from "react";
import Image from "next/image";
import { useModalDialog } from "@/utils/useModalDialog";
import { formatTime } from "@/utils/useGameTimer";
import { mazeCharacters, type MazeCharacter } from "../mazeCharacters";

export default function MazeGameEndDialog({
  character,
  seconds,
  onPlayAgain,
  onBackToGames,
}: {
  character: MazeCharacter;
  seconds: number;
  onPlayAgain: () => void;
  onBackToGames: () => void;
}) {
  const dialogRef = useModalDialog();
  const titleId = useId();
  const timeId = useId();

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={timeId}
      // The game is over, so there's nothing for Escape to go back to: the player picks a button
      onCancel={(event) => event.preventDefault()}
      className="maze-dialog"
    >
      <div className="maze-dialog__content">
        <Image
          src={info.vibingSrc}
          alt=""
          width={info.vibingWidth}
          height={info.vibingHeight}
          className={`maze-vibing maze-vibing--${info.id}`}
        />

        <h2 id={titleId} className="maze-dialog__title font-fredoka">
          Maze completed! You did it! <span aria-hidden="true">🎉</span>
        </h2>

        <p id={timeId} className="maze-dialog__time font-noto-sans">
          Time completed: {formatTime(seconds)}
        </p>

        <div className="maze-dialog__buttons">
          <button
            type="button"
            onClick={onPlayAgain}
            className="maze-dialog__button font-noto-sans"
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={onBackToGames}
            className="maze-dialog__button maze-dialog__button--secondary font-noto-sans"
          >
            Back to Games
          </button>
        </div>
      </div>
    </dialog>
  );
}
