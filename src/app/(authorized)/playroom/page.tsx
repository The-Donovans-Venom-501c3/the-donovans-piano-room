"use client";

import { useState } from "react";
import AuthorizedWrapper2 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper2";
import { authorizedWrapperTitles } from "@/utils/general";
import { nav4leftLinks } from "@/utils/stores";
import GamesTabSwitcher, { type GamesTab } from "@/components/GamesTabSwitcher/GamesTabSwitcher";

export default function PlayroomPage() {
  const [activeTab, setActiveTab] = useState<GamesTab>("dashboard");

  return (
    <AuthorizedWrapper2
      pageTitle={authorizedWrapperTitles.Playroom}
      openedLink={nav4leftLinks.playroom}
    >
      <GamesTabSwitcher activeTab={activeTab} onChange={setActiveTab} />
    </AuthorizedWrapper2>
  );
}
