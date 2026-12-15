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
    <div className="maze-card maze-card--fade-in maze-difficulty-select">
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="maze-heading font-be-vietnam-pro"
      >
        Select your <span className="maze-heading__highlight">level difficulty</span>
      </h2>

      <div className="maze-difficulty-select__content">
        <div className="maze-difficulty-select__guide">
          <div className="maze-bubble maze-difficulty-select__bubble font-noto-sans">
            <p>
              Hey Superstars! Get ready for musical fun. Identify the note on the staff and move to
              the next level, with less than three mistakes. Learn note basics and become a pro!
            </p>
            <p className="maze-difficulty-select__bubble-cta">Choose the level you want to play!</p>
            <span
              aria-hidden="true"
              className="maze-bubble__tail maze-difficulty-select__tail"
            />
          </div>
          <Image
            src={info.vibingSrc}
            alt=""
            width={info.vibingWidth}
            height={info.vibingHeight}
            className={`maze-vibing maze-vibing--${info.id} maze-difficulty-select__character`}
          />
        </div>

        <ul
          role="list"
          aria-labelledby={headingId}
          className="maze-difficulty-select__levels"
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
