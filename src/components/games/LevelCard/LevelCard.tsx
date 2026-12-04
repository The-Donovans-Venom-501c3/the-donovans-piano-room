import Image from "next/image";
import type { HighScore } from "@/app/games/types";
import "./LevelCard.scss";

export type DifficultyLevel = "easy" | "medium" | "hard";

export interface LevelCardProps {
  level: DifficultyLevel;
  record?: HighScore;
  unlocked: boolean;
  completed: boolean;
  lockedHint?: string;
  onSelect: (level: DifficultyLevel) => void;
}

export default function LevelCard({
  level,
  record,
  unlocked,
  completed,
  lockedHint,
  onSelect,
}: LevelCardProps) {
  const title = level.charAt(0).toUpperCase() + level.slice(1);
  const icon = completed
    ? { src: "/games/Played Level.svg", alt: "Completed", width: 53, height: 59 }
    : unlocked
      ? { src: "/games/Gold Padlock.svg", alt: "Unlocked", width: 53, height: 70 }
      : { src: "/games/Grey padlock.svg", alt: "Locked", width: 53, height: 70 };

  return (
    <div
      className={`difficulty-card ${level} ${unlocked ? "" : "locked"} ${completed ? "completed" : ""}`}
      onClick={unlocked ? () => onSelect(level) : undefined}
      aria-disabled={!unlocked}
      title={unlocked ? undefined : lockedHint}
    >
      <div className="card-left">
        <b className="level-title">{title}</b>
        {record && (
          <p className="high-score-tag">
            <span className="high-score-label">Your Highest Score:</span>
            <b className="high-score">{record.score}</b>
          </p>
        )}
      </div>
      <Image
        className="card-status-icon"
        src={icon.src}
        alt={icon.alt}
        width={icon.width}
        height={icon.height}
      />
    </div>
  );
}
