import "./Sidebar.scss";
import AverageScore from "./AverageScore/AverageScore";
import Highlights from "./Highlights/Highlights";

interface SidebarProps {
  isHelpOpen: boolean;
  onOpenHelp: (opener: HTMLElement) => void;
  averageScore: number | null;
}

export default function Sidebar({
  isHelpOpen,
  onOpenHelp,
  averageScore,
}: SidebarProps) {
  return (
    <div className="report-sidebar">
      <AverageScore
        isHelpOpen={isHelpOpen}
        onOpenHelp={onOpenHelp}
        averageScore={averageScore}
      />
      <Highlights />
    </div>
  );
}
