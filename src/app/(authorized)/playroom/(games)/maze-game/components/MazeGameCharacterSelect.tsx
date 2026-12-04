"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";

export type MazeCharacter = "crescendo" | "melody" | "allegro";

const characters: {
  id: MazeCharacter;
  name: string;
  src: string;
  width: number;
  tileClassName: string;
}[] = [
  {
    id: "crescendo",
    name: "Crescendo the Cat",
    src: "/games/playroom/characterCrescendo.svg",
    width: 145,
    tileClassName: "hover:bg-[#CDF2FF] focus-visible:bg-[#CDF2FF] active:bg-[#CDF2FF]",
  },
  {
    id: "melody",
    name: "Melody the Metronome",
    src: "/games/playroom/characterMelody.svg",
    width: 145,
    tileClassName: "hover:bg-[#EEE2FE] focus-visible:bg-[#EEE2FE] active:bg-[#EEE2FE]",
  },
  {
    id: "allegro",
    name: "Allegro the Whole Note",
    src: "/games/playroom/characterAllegro.svg",
    width: 200,
    tileClassName: "hover:bg-[#DBFFDA] focus-visible:bg-[#DBFFDA] active:bg-[#DBFFDA]",
  },
];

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
    <div className="absolute inset-x-[6%] inset-y-[13.5%] flex flex-col items-center justify-center rounded-[16px] bg-white">
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="font-be-vietnam-pro text-[3.2rem] font-semibold tracking-[-0.02em] text-[#1C1A1A] focus:outline-none"
      >
        Choose your <span className="text-[#E98427]">character</span>
      </h2>

      <ul
        role="list"
        aria-labelledby={headingId}
        className="mt-[8%] grid w-full grid-cols-3 px-[3.5%]"
      >
        {characters.map((character) => (
          <li
            key={character.id}
            className="flex justify-center"
          >
            <button
              type="button"
              onClick={() => onSelect(character.id)}
              className={`group flex w-[93%] flex-col items-center gap-[3.3vh] rounded-[16px] pb-[2vh] pt-[3.3vh] transition-colors active:translate-y-0 active:shadow-none focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#6F219E] motion-reduce:transition-none ${character.tileClassName}`}
            >
              <Image
                src={character.src}
                alt=""
                width={character.width}
                height={186}
                className="h-[27vh] w-auto"
              />
              <span className="font-be-vietnam-pro text-[1.6rem] font-semibold tracking-[-0.02em] text-[#1C1A1A] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                {character.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
