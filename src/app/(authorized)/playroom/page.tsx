"use client";

import AuthorizedWrapper2 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper2";
import { authorizedWrapperTitles } from "@/utils/general";
import { nav4leftLinks } from "@/utils/stores";

export default function PlayroomPage() {
  return (
    <AuthorizedWrapper2
      pageTitle={authorizedWrapperTitles.Playroom}
      openedLink={nav4leftLinks.playroom}
    >
      <p>Playroom coming soon</p>
    </AuthorizedWrapper2>
  );
}
