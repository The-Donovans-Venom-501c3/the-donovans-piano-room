import { useEffect, useRef, useState } from "react";
import "./Report.scss";
import Rankings from "./Rankings/Rankings";
import Sidebar from "./Sidebar/Sidebar";
// import HelpCenter from "./HelpCenter/HelpCenter";
import type { SelectGameHandler } from "@/app/games/types";
import { gamesApi, type GamesReportResponse } from "@/lib/api/gamesService";

interface ReportProps {
  onSelectGame: SelectGameHandler;
}

export default function Report({ onSelectGame }: ReportProps) {
  const [report, setReport] = useState<GamesReportResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const helpOpenerRef = useRef<HTMLElement | null>(null);

  const openHelp = (opener: HTMLElement) => {
    helpOpenerRef.current = opener;
    setIsHelpOpen(true);
  };

  const closeHelp = () => {
    setIsHelpOpen(false);
    helpOpenerRef.current?.focus();
  };

  const loadReport = async () => {
    setStatus("loading");
    setError(null);
    try {
      setReport(await gamesApi.getReport());
      setStatus("ready");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your Games Report could not be loaded.");
      setStatus("error");
    }
  };

  useEffect(() => { void loadReport(); }, []);

  return (
    <section className="games-report-view">
      <div className="report-main">
        <h2 className="report-heading font-montserrat">
          A closer look into your achievements
        </h2>
        <p className="report-description font-roboto">
          Check your streaks, best scores, games most played, and more, and how they change over time.
        </p>

        {/* Main Report Content */}
        {status === "loading" ? (
          <p role="status" className="rankings-empty">Loading your Games Report...</p>
        ) : status === "error" ? (
          <div role="alert" className="rankings-empty">
            <p>{error}</p>
            <button type="button" onClick={() => void loadReport()}>Try Again</button>
          </div>
        ) : report ? (
          <Rankings onSelectGame={onSelectGame} report={report} />
        ) : null}
      </div>

      {/* Report Averages/Highlights */}
      <Sidebar isHelpOpen={isHelpOpen} onOpenHelp={openHelp} averageScore={report?.averageScore ?? null} />

      {/* Help Center Popover */}
      {/* <HelpCenter isOpen={isHelpOpen} onClose={closeHelp} /> */}
    </section>
  );
}
