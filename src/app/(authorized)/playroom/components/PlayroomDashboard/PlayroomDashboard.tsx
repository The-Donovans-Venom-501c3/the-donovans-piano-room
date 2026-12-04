"use client";

import { useId } from "react";
import GameBreakIntro from "@/components/GameBreakIntro/GameBreakIntro";
import GameCard from "@/components/GameCard/GameCard";

export default function PlayroomDashboard() {
  const promptId = useId();

  return (
    <div className="flex w-full items-start gap-[48px]">
      <GameBreakIntro
        description="Woohoo! It&apos;s time for some musical fun and games!"
        prompt="Pick a super-fun music game!"
        promptId={promptId}
      />
      <ul
        role="list"
        aria-labelledby={promptId}
        className="grid max-w-[1050px] flex-1 grid-cols-2 gap-x-[32px] gap-y-[21px]"
      >
        <li>
          <GameCard
            icon="/games/CleanAndFind.svg"
            title="Clean and Find"
            tips="Identify the note and clean the street"
          />
        </li>
        <li>
          <GameCard
            icon="/games/MazeGame.svg"
            title="Maze Game"
            tips="Find your way through a fun maze"
          />
        </li>
        <li>
          <GameCard
            icon="/games/RhythmGame.svg"
            title="Rhythm Game"
            tips="Match the rhythm in the ocean"
          />
        </li>
      </ul>
    </div>
  );
}
