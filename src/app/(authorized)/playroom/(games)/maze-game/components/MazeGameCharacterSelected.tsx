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
    <div className="absolute inset-x-[6%] inset-y-[13.5%] flex flex-col items-center rounded-[16px] bg-white px-[8.2%] pb-[9.6vh] pt-[7vh] [&>*]:animate-fade-in motion-reduce:[&>*]:animate-none">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="font-be-vietnam-pro text-[3.2rem] font-semibold tracking-[-0.02em] text-[#E98427] focus:outline-none"
      >
        {info.name}
      </h2>

      <div className="mt-[11.8vh] flex items-start">
        <div className="flex flex-col items-center">
          <Image
            src={info.src}
            alt=""
            width={info.width}
            height={info.height}
            className="relative h-[27vh] w-auto"
          />
          <div className="-mt-[1.5vh] h-[3vh] w-[30vh] rounded-[50%] bg-[#DDDADA]" />
        </div>

        <p className={`relative max-w-[26vh] rounded-[16px] bg-[#F8DCB0] px-[1.6rem] py-[1.2rem] text-[1.4rem] text-[#1C1A1A] font-noto-sans ${info.bubbleClassName}`}>
          {info.catchphrase}
          <span
            aria-hidden="true"
            className="absolute -bottom-[19px] left-[2px] h-[32px] w-[32px] bg-[#F8DCB0] [clip-path:polygon(30%_0,100%_0,0_100%)]"
          />
        </p>
      </div>

      <div className="mt-auto flex w-full justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border-2 border-[#6F219E] bg-white px-[2.4rem] py-[0.8rem] font-roboto text-[1.6rem] font-bold text-[#6F219E] transition-colors duration-200 hover:bg-[#F3E8FF] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#6F219E] active:translate-y-[2px] active:bg-[#F3E8FF] active:shadow-none motion-reduce:transition-none"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="rounded-full border-2 border-[#6F219E] bg-[#6F219E] px-[2.4rem] py-[0.8rem] font-roboto text-[1.6rem] font-bold text-white transition-colors duration-200 hover:border-[#5C1A85] hover:bg-[#5C1A85] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#6F219E] active:translate-y-[2px] active:border-[#5C1A85] active:bg-[#5C1A85] active:shadow-none motion-reduce:transition-none"
        >
          Next
        </button>
      </div>
    </div>
  );
}
