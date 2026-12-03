"use client";

import { useState } from "react";
import Image from "next/image";
import AuthorizedWrapper2 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper2";
import { authorizedWrapperTitles } from "@/utils/general";
import { nav4leftLinks } from "@/utils/stores";
import GamesTabSwitcher, { type GamesTab } from "@/components/GamesTabSwitcher/GamesTabSwitcher";
import GameBreakIntro from "@/components/GameBreakIntro/GameBreakIntro";

export default function PlayroomPage() {
  const [activeTab, setActiveTab] = useState<GamesTab>("dashboard");

  return (
    <AuthorizedWrapper2
      pageTitle={authorizedWrapperTitles.Playroom}
      openedLink={nav4leftLinks.playroom}
      background={
        <div className="pointer-events-none absolute left-1/2 top-0 h-full w-[69%] -translate-x-1/2 opacity-95">
          <Image src="/games/HomePageLight.svg" alt="" fill className="object-fill" />
        </div>
      }
    >
      <GamesTabSwitcher activeTab={activeTab} onChange={setActiveTab} />
      {activeTab === "dashboard" && (
        <GameBreakIntro
          description="Woohoo! It&apos;s time for some musical fun and games!"
          prompt="Pick a super-fun music game!"
        />
      )}
      {activeTab === "report" && (
        <p>
          {/* TODO: Playroom report */}
          Coming soon!
        </p>
      )}
    </AuthorizedWrapper2>
  );
}
