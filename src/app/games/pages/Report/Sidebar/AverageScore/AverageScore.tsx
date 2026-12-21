import "./AverageScore.scss";
// import InfoButton from "../InfoButton/InfoButton";

interface AverageScoreProps {
  isHelpOpen: boolean;
  onOpenHelp: (opener: HTMLElement) => void;
  averageScore: number | null;
}

export default function AverageScore({
  isHelpOpen,
  onOpenHelp,
  averageScore,
}: AverageScoreProps) {

  return (
    <section className="score-block">
      <h3 className="score-heading font-roboto">Average score</h3>
      {/* <InfoButton
        label="More info about average score"
        expanded={isHelpOpen}
        controls="help-center"
        onClick={(event) => onOpenHelp(event.currentTarget)}
      /> */}
      <p className="score font-montserrat">
        {averageScore !== null ? (
          <>
            {averageScore}
            <span className="sr-only"> out of 100</span>
          </>
        ) : (
          <>
            <span aria-hidden="true">–</span>
            <span className="sr-only">No games played yet</span>
          </>
        )}
      </p>
    </section>
  );
}
