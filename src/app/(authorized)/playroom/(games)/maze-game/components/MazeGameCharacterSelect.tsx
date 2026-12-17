"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { mazeCharacters, type MazeCharacter } from "../mazeCharacters";

export default function MazeGameCharacterSelect({
  onSelect,
}: {
  onSelect: (character: MazeCharacter) => void;
}) {
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="maze-card">
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="maze-heading font-be-vietnam-pro"
      >
        Choose your <span className="maze-heading__highlight">character</span>
      </h2>

      <ul
        role="list"
        aria-labelledby={headingId}
        className="maze-character-select__list"
      >
        {mazeCharacters.map((character) => (
          <li
            key={character.id}
            className="maze-character-select__item"
          >
            <button
              type="button"
              onClick={() => onSelect(character.id)}
              className={`maze-character-select__tile maze-character-select__tile--${character.id}`}
            >
              <Image
                src={character.src}
                alt=""
                width={character.width}
                height={character.height}
                className="maze-character-select__image"
              />
              <span className="maze-character-select__name font-be-vietnam-pro">
                {character.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
