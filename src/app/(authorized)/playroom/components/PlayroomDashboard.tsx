"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import GameBreakIntro from "@/components/games/GameBreakIntro";
import GameCard from "@/components/games/GameCard";

export default function PlayroomDashboard() {
  const promptId = useId();
  const router = useRouter();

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
        {/* <li>
          <GameCard
            icon="/games/playroom/CleanAndFind.svg"
            title="Clean and Find"
            tips="Identify the note and clean the street"
          />
        </li> */}
        <li>
          <GameCard
            icon="/games/playroom/MazeGame.svg"
            title="Maze Game"
            tips="Find your way through a fun maze"
            onClick={() => router.push("/playroom/maze-game")}
          />
        </li>
        {/* <li>
          <GameCard
            icon="/games/playroom/RhythmGame.svg"
            title="Rhythm Game"
            tips="Match the rhythm in the ocean"
          />
        </li> */}
      </ul>
    </div>
  );
}
