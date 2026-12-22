import "./Rankings.scss";
// import RankingsNavigation from "./RankingsNavigation/RankingsNavigation";
import RankingsContent from "./RankingsContent/RankingsContent";
import type { SelectGameHandler } from "@/app/games/types";
import type { GamesReportResponse } from "@/lib/api/gamesService";

interface RankingsProps {
  onSelectGame: SelectGameHandler;
  report: GamesReportResponse;
}

export default function Rankings({ onSelectGame, report }: RankingsProps) {
  return (
    <section className="rankings-block">
      <h3 className="rankings-heading font-roboto">Your rankings</h3>
      {/* Rankings Date Pagination */}
      {/* <RankingsNavigation /> */}

      <RankingsContent onSelectGame={onSelectGame} report={report} />
    </section>
  );
}
