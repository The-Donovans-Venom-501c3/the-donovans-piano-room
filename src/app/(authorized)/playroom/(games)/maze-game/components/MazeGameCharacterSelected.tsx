"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { mazeCharacters, type MazeCharacter } from "../mazeCharacters";

export default function MazeGameCharacterSelected({
  character,
  onBack,
  onNext,
}: {
  character: MazeCharacter;
  onBack: () => void;
  onNext: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const info = mazeCharacters.find(({ id }) => id === character);
  if (!info) return null;

  return (
    <div className="maze-card maze-card--fade-in maze-character-selected">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="maze-heading maze-heading--orange font-be-vietnam-pro"
      >
        {info.name}
      </h2>

      <div className="maze-character-selected__scene">
        <div className="maze-character-selected__character">
          <Image
            src={info.src}
            alt=""
            width={info.width}
            height={info.height}
            className="maze-character-selected__image"
          />
          <div className="maze-character-selected__shadow" />
        </div>

        <p className={`maze-bubble maze-character-selected__bubble maze-character-selected__bubble--${info.id} font-noto-sans`}>
          {info.catchphrase}
          <span
            aria-hidden="true"
            className="maze-bubble__tail maze-character-selected__tail"
          />
        </p>
      </div>

      <div className="maze-character-selected__buttons">
        <button
          type="button"
          onClick={onBack}
          className="maze-pill-button maze-pill-button--back font-roboto"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="maze-pill-button maze-pill-button--next font-roboto"
        >
          Next
        </button>
      </div>
    </div>
  );
}
