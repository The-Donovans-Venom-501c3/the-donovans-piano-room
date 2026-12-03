"use client";

import "./GamesTabSwitcher.scss";

export type GamesTab = "dashboard" | "report";

export default function GamesTabSwitcher({
  activeTab,
  onChange,
}: {
  activeTab: GamesTab;
  onChange: (tab: GamesTab) => void;
}) {
  return (
    <div className={`tab-switcher-pill ${
      activeTab === "dashboard" ? "dashboard-active" : "report-active"
    }`}>
      <button
        className={`tab font-roboto ${activeTab === "dashboard" ? "active" : ""}`}
        onClick={() => onChange("dashboard")}
      >
        Games dashboard
      </button>
      <button
        className={`tab font-roboto ${activeTab === "report" ? "active" : ""}`}
        onClick={() => onChange("report")}
      >
        Games&apos; report
      </button>
    </div>
  );
}
