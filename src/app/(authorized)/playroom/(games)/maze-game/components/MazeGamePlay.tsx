"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { formatTime, useGameTimer } from "@/utils/useGameTimer";
import { type DifficultyLevel } from "@/components/games/LevelCard";
import { type MazeCharacter, mazeCharacters } from "../mazeCharacters";
import { easyMaze, type Direction } from "../mazePaths";
import MazeGameEndDialog from "./MazeGameEndDialog";

type MazeGameModal = "pause" | "exit" | "end" | null;

// How long one slide takes. Keep in sync with .maze-play__walker's transition in MazeGame.scss.
const MOVE_MS = 500;
// How long the winking mascot stays at the village before the end dialog opens
const FINISH_PAUSE_MS = 1200;

// The big mascot's bubble from the first move until the whole note is grabbed
const WHOLE_NOTE_FACT =
  "The whole note is a single note equivalent to or lasting as long as two half notes or four quarter notes.";

const directions: Direction[] = ["up", "down", "left", "right"];

const arrows: Record<Direction, { src: string; width: number; height: number }> = {
  up: { src: "/games/playroom/maze-game/ArrowUp.svg", width: 35, height: 39 },
  down: { src: "/games/playroom/maze-game/ArrowDown.svg", width: 35, height: 39 },
  left: { src: "/games/playroom/maze-game/ArrowLeft.svg", width: 39, height: 35 },
  right: { src: "/games/playroom/maze-game/ArrowRight.svg", width: 39, height: 35 },
};

const keyDirections: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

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
  const [position, setPosition] = useState(easyMaze.start);
  const [isMoving, setIsMoving] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [hasNote, setHasNote] = useState(false);
  // Stopped at the quarter note without the whole note: the mascot cries and the big mascot reminds the player
  const [atQuarterNote, setAtQuarterNote] = useState(false);
  // The whole note fact shows from the first move until the mascot grabs the whole note
  const [hasMoved, setHasMoved] = useState(false);
  const [finished, setFinished] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The clock stops as soon as the note reaches the village, not when the dialog opens
  const [timerSeconds] = useGameTimer(modal === null && !finished);

  // Only the Easy maze exists so far
  const point = easyMaze.points[position];

  function move(direction: Direction) {
    const next = point.exits[direction];
    if (!next || isMoving || finished || modal) return;

    if (direction === "left" || direction === "right") setFacingLeft(direction === "left");
    setPosition(next);
    setIsMoving(true);
    setAtQuarterNote(false);

    const isFirstMove = !hasMoved;
    setHasMoved(true);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timeoutRef.current = setTimeout(() => arrive(next, isFirstMove), reduceMotion ? 0 : MOVE_MS);
  }

  function arrive(pointId: string, isFirstMove: boolean) {
    setIsMoving(false);

    if (pointId === easyMaze.village && hasNote) {
      setFinished(true);
      setAnnouncement("You brought the whole note back to the village!");
      timeoutRef.current = setTimeout(() => setModal("end"), FINISH_PAUSE_MS);
      return;
    }

    const open = directions.filter((direction) => easyMaze.points[pointId].exits[direction]);
    const list = new Intl.ListFormat("en", { type: "disjunction" }).format(open);

    let message = `You can go ${list}.`;
    if (pointId === easyMaze.wholeNote && !hasNote) {
      setHasNote(true);
      message = `You snatched the whole note! Now bring it back to the village. ${message}`;
    } else if (pointId === easyMaze.quarterNote && !hasNote) {
      setAtQuarterNote(true);
      message = `Oh no, that's a quarter note! Remember, we're looking for the missing whole note. ${message}`;
    } else if (pointId === easyMaze.village) {
      message = `Find the whole note first, then bring it back here. ${message}`;
    }
    // Screen readers hear the fact once, with the first move
    setAnnouncement(isFirstMove ? `${WHOLE_NOTE_FACT} ${message}` : message);
  }

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Arrow keys move the mascot too. No dependency array, so it always calls the latest `move`.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const direction = keyDirections[event.key];
      if (!direction || modal) return;
      event.preventDefault(); // stops the page from scrolling
      move(direction);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Don't leave a pending move or end dialog behind if the game unmounts (Try again, Exit)
  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  // Characters without crying artwork keep smiling at the quarter note
  const crying =
    atQuarterNote && info.cryingSrc && info.cryingWidth && info.cryingHeight
      ? { src: info.cryingSrc, width: info.cryingWidth, height: info.cryingHeight }
      : null;
  // Which of the big mascot's bubbles is showing
  const bubble = atQuarterNote ? "reminder" : hasMoved && !hasNote ? "fact" : null;

  const walkerImage = hasNote
    ? { src: info.winkingSrc, width: info.winkingWidth, height: info.winkingHeight }
    : crying ?? { src: info.smilingSrc, width: info.smilingWidth, height: info.smilingHeight };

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

        {!hasNote && (
          <Image
            src="/games/playroom/maze-game/WholeNote.svg"
            alt="Whole note"
            width={37}
            height={37}
            className="maze-play__note maze-play__note--whole"
          />
        )}
        <Image
          src={
            atQuarterNote
              ? "/games/playroom/maze-game/QuarterNoteWrong.svg"
              : "/games/playroom/maze-game/QuarterNote.svg"
          }
          alt="Quarter note"
          width={37}
          height={37}
          className="maze-play__note maze-play__note--quarter"
        />

        <Image
          src={info.src}
          alt=""
          width={info.width}
          height={info.height}
          className={`maze-play__mascot maze-play__mascot--${info.id}`}
        />
        {/* Both bubbles stay on the page so they can fade out as well as in. The reminder takes the fact's place at the quarter note. */}
        <p
          className={`maze-bubble maze-play__bubble maze-play__bubble--${info.id}${bubble === "fact" ? "" : " maze-play__bubble--hidden"} font-noto-sans`}
        >
          {WHOLE_NOTE_FACT}
          <span
            aria-hidden="true"
            className="maze-bubble__tail maze-play__bubble-tail"
          />
        </p>
        <p
          className={`maze-bubble maze-play__bubble maze-play__bubble--${info.id}${bubble === "reminder" ? "" : " maze-play__bubble--hidden"} font-noto-sans`}
        >
          Remember, we’re looking for the missing <strong>whole note!</strong>
          <span
            aria-hidden="true"
            className="maze-bubble__tail maze-play__bubble-tail"
          />
        </p>

        <div
          className="maze-play__walker"
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        >
          <Image
            src={walkerImage.src}
            alt={info.name}
            width={walkerImage.width}
            height={walkerImage.height}
            className={`maze-play__walker-image${crying ? " maze-play__walker-image--crying" : ""}${facingLeft ? " maze-play__walker-image--left" : ""}`}
          />
          {hasNote && (
            <Image
              src="/games/playroom/maze-game/WholeNoteSnatched.svg"
              alt="with the whole note"
              width={27}
              height={27}
              className={`maze-play__snatched maze-play__snatched--${info.id}${facingLeft ? " maze-play__snatched--facing-left" : ""}`}
            />
          )}

          {/* All four stay on the page so focus isn't lost when a direction closes */}
          {directions.map((direction) => {
            const canGo = Boolean(point.exits[direction]) && !isMoving && !finished;
            return (
              <button
                key={direction}
                type="button"
                aria-label={`Move ${direction}`}
                aria-disabled={!canGo}
                onClick={() => move(direction)}
                className={`maze-play__arrow maze-play__arrow--${direction}`}
              >
                <Image
                  src={arrows[direction].src}
                  alt=""
                  width={arrows[direction].width}
                  height={arrows[direction].height}
                  className="maze-play__arrow-image"
                />
              </button>
            );
          })}
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="maze-play__heading font-noto-sans"
        >
          Bring the missing whole note back to the village!
        </h2>
        <p className="sr-only">Use the arrow buttons or your arrow keys to move.</p>
        <p className="sr-only" aria-live="polite">{announcement}</p>
      </div>

      {modal === "end" && (
        <MazeGameEndDialog
          character={character}
          seconds={timerSeconds}
          onPlayAgain={onTryAgain}
          onBackToGames={onExit}
        />
      )}
    </>
  );
}
