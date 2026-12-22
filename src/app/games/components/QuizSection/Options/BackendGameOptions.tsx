import { useMemo, useState } from "react";
import type { GameType } from "../../../types";
import type {
  ChoiceAnswerInput,
  GameAnswer,
  GameAnswerInput,
  GameOption,
  ScaleAnswer,
} from "@/lib/api/gamesService";
import MathOptions from "./MathOptions/MathOptions";
import ReadingOptions from "./ReadingOptions/ReadingOptions";
import "./Options.scss";

const NOTE_ORDER = ["c", "d", "e", "f", "g", "a", "b"];

const INTERVAL_ORDER = [
  [
    "interval-major-second",
    "interval-major-third",
    "interval-perfect-fourth",
    "interval-perfect-fifth",
    "interval-major-sixth",
    "interval-major-seventh",
  ],
  [
    "interval-minor-second",
    "interval-minor-third",
    "interval-minor-sixth",
    "interval-minor-seventh",
  ],
  ["interval-octave", "interval-unison"],
];

const KEY_OPTION_ORDER = [
  "key-c-sharp",
  "key-d",
  "key-e",
  "key-f",
  "key-g",
  "key-a",
  "key-b",
  "key-c-flat",
  "key-d-flat",
  "key-e-flat",
  "key-f-sharp",
  "key-g-flat",
  "key-a-flat",
  "key-b-flat",
];

const SCALE_ROOT_ORDER = [
  "root-c",
  "root-d",
  "root-e",
  "root-f",
  "root-g",
  "root-a",
  "root-b",
  "root-c-sharp",
  "root-d-flat",
  "root-e-flat",
  "root-f-sharp",
  "root-g-sharp",
  "root-a-flat",
  "root-b-flat",
];

const INTERVAL_LABELS: Record<string, string> = {
  "interval-major-second": "M2",
  "interval-major-third": "M3",
  "interval-perfect-fourth": "P4",
  "interval-perfect-fifth": "P5",
  "interval-major-sixth": "M6",
  "interval-major-seventh": "M7",
  "interval-minor-second": "m2",
  "interval-minor-third": "m3",
  "interval-minor-sixth": "m6",
  "interval-minor-seventh": "m7",
  "interval-octave": "Octave",
  "interval-unison": "Unison",
};

const optionRootRank = (option: GameOption): number => {
  const match = option.id.match(/-(c|d|e|f|g|a|b)(?:-|$)/);
  return match ? NOTE_ORDER.indexOf(match[1]) : Number.MAX_SAFE_INTEGER;
};

const sortByRoot = (options: GameOption[]): GameOption[] =>
  [...options].sort((left, right) => optionRootRank(left) - optionRootRank(right));

const hasAccidental = (option: GameOption, accidental: "sharp" | "flat") =>
  option.id.includes(`-${accidental}`);

const isNatural = (option: GameOption) =>
  !hasAccidental(option, "sharp") && !hasAccidental(option, "flat");

const orderedByIds = (options: GameOption[], ids: string[]) =>
  ids.flatMap((id) => options.filter((option) => option.id === id));

const getChoiceRows = (gameType: GameType, input: ChoiceAnswerInput): GameOption[][] => {
  const options = input.options;

  if (gameType === "note" || gameType === "ledger") {
    return [
      sortByRoot(options.filter(isNatural)),
      sortByRoot(options.filter((option) => hasAccidental(option, "sharp"))),
      sortByRoot(options.filter((option) => hasAccidental(option, "flat"))),
    ];
  }

  if (gameType === "chord") {
    const majors = options.filter((option) => option.id.endsWith("-major"));
    const minors = options.filter((option) => option.id.endsWith("-minor"));
    return [
      sortByRoot(majors.filter(isNatural)),
      sortByRoot(majors.filter((option) => hasAccidental(option, "sharp"))),
      sortByRoot(majors.filter((option) => hasAccidental(option, "flat"))),
      sortByRoot(minors),
    ];
  }

  if (gameType === "interval") {
    return INTERVAL_ORDER.map((ids) => orderedByIds(options, ids));
  }

  if (gameType === "major-minor") {
    return [
      orderedByIds(options, [
        "quality-major",
        "quality-natural",
        "quality-harmonic",
        "quality-melodic",
      ]),
    ];
  }

  if (gameType === "key") {
    return [orderedByIds(options, KEY_OPTION_ORDER)];
  }

  return [options];
};

const getChoiceLabel = (gameType: GameType, option: GameOption): string => {
  if (gameType === "interval") return INTERVAL_LABELS[option.id] ?? option.label;
  if (gameType === "chord") {
    const root = option.label.replace(/\s+(Major|Minor)$/i, "");
    return option.id.endsWith("-minor") ? `${root}m` : root;
  }
  return option.label;
};

const answerFingerprint = (answer: GameAnswer): string => {
  switch (answer.kind) {
    case "choice":
      return `choice:${answer.optionId}`;
    case "scale":
      return `scale:${answer.rootOptionId}:${answer.qualityOptionId}`;
    case "numeric":
      return `numeric:${answer.value}`;
    case "letters":
      return `letters:${answer.values.join(",")}`;
  }
};

interface BackendGameOptionsProps {
  gameType: GameType;
  answerInput: GameAnswerInput;
  wrongAnswers?: GameAnswer[];
  correctAnswer?: GameAnswer | null;
  locked?: boolean;
  readingAnswer?: string | null;
  readingHasLetters?: boolean;
  onClearReading?: () => void;
  onAnswer: (answer: GameAnswer) => void;
}

export default function BackendGameOptions({
  gameType,
  answerInput,
  wrongAnswers = [],
  correctAnswer = null,
  locked = false,
  readingAnswer = null,
  readingHasLetters = false,
  onClearReading,
  onAnswer,
}: BackendGameOptionsProps) {
  const [selectedScaleRootId, setSelectedScaleRootId] = useState("");
  const wrongFingerprints = useMemo(
    () => new Set(wrongAnswers.map(answerFingerprint)),
    [wrongAnswers],
  );

  if (answerInput.kind === "numeric") {
    const wrongValues = wrongAnswers.flatMap((answer) =>
      answer.kind === "numeric" ? [answer.value] : [],
    );
    const correctValue = correctAnswer?.kind === "numeric" ? correctAnswer.value : null;
    return (
      <MathOptions
        handleOptionClick={(value) => onAnswer({ kind: "numeric", value })}
        wrongOptions={wrongValues}
        correctOption={correctValue}
        locked={locked}
        maximumLength={answerInput.maximumLength}
      />
    );
  }

  if (answerInput.kind === "letters") {
    const wrongValues = wrongAnswers.flatMap((answer) =>
      answer.kind === "letters" ? [answer.values.join(",")] : [],
    );
    const correctValue =
      correctAnswer?.kind === "letters" ? correctAnswer.values.join(",") : null;
    return (
      <ReadingOptions
        handleOptionClick={(value) =>
          onAnswer({ kind: "letters", values: value.split(",") })
        }
        wrongOptions={wrongValues}
        correctOption={correctValue}
        locked={locked}
        answer={readingAnswer}
        hasLetters={readingHasLetters}
        onClear={onClearReading}
        allowedValues={answerInput.allowedValues}
      />
    );
  }

  if (answerInput.kind === "scale") {
    const correctScale = correctAnswer?.kind === "scale" ? correctAnswer : null;
    const selectedRoot = answerInput.rootOptions.find(
      (option) => option.id === selectedScaleRootId,
    );

    return (
      <>
        <div className="small-btn-wrapper scale">
          {orderedByIds(answerInput.rootOptions, SCALE_ROOT_ORDER).map((option) => (
            <button
              type="button"
              className={`option-btn small-btn ${
                option.id === correctScale?.rootOptionId
                  ? "correct"
                  : option.id === selectedScaleRootId
                    ? "selected-note"
                    : ""
              }`}
              disabled={locked}
              key={option.id}
              onClick={() => setSelectedScaleRootId(option.id)}
            >
              {option.label}
            </button>
          ))}
          {Array.from({ length: Math.max(0, 14 - answerInput.rootOptions.length) }, (_, index) => (
            <div className="option-blank" key={`scale-root-blank-${index}`} />
          ))}
        </div>
        <div className="large-btn-wrapper scale">
          {answerInput.qualityOptions.map((option) => {
            const answer: ScaleAnswer = {
              kind: "scale",
              rootOptionId: selectedScaleRootId,
              qualityOptionId: option.id,
            };
            const isWrong =
              !!selectedScaleRootId && wrongFingerprints.has(answerFingerprint(answer));
            const isCorrect =
              option.id === correctScale?.qualityOptionId &&
              selectedScaleRootId === correctScale.rootOptionId;

            return (
              <button
                type="button"
                className={`option-btn large-btn ${selectedRoot ? "note-selected" : ""} ${
                  locked ? "locked" : ""
                } ${isWrong ? "wrong" : isCorrect ? "correct" : ""}`}
                key={option.id}
                onClick={() => selectedScaleRootId && onAnswer(answer)}
                disabled={locked || !selectedScaleRootId || isWrong}
                title={!locked && !selectedScaleRootId ? "Select a Note to Enable" : undefined}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </>
    );
  }

  const rows = getChoiceRows(gameType, answerInput);
  const wrongOptionIds = new Set(
    wrongAnswers.flatMap((answer) => (answer.kind === "choice" ? [answer.optionId] : [])),
  );
  const correctOptionId = correctAnswer?.kind === "choice" ? correctAnswer.optionId : null;
  const usesLargeButtons = gameType === "major-minor";
  const wrapperClass = usesLargeButtons
    ? "large-btn-wrapper major-minor"
    : `small-btn-wrapper ${gameType}`;

  return (
    <div className={`${gameType}-options-container`}>
      {rows.map((row, rowIndex) => (
        <div className={wrapperClass} key={`${gameType}-row-${rowIndex}`}>
          {row.map((option) => (
            <button
              type="button"
              key={option.id}
              className={`option-btn ${usesLargeButtons ? "large-btn" : "small-btn"} ${
                wrongOptionIds.has(option.id)
                  ? "wrong"
                  : option.id === correctOptionId
                    ? "correct"
                    : ""
              }`}
              onClick={() => onAnswer({ kind: "choice", optionId: option.id })}
              disabled={locked || wrongOptionIds.has(option.id)}
              title={option.label}
            >
              {getChoiceLabel(gameType, option)}
            </button>
          ))}
          {(gameType === "note" || gameType === "ledger" || gameType === "chord") &&
            Array.from({ length: Math.max(0, 7 - row.length) }, (_, index) => (
              <div className="option-blank" key={`${gameType}-blank-${rowIndex}-${index}`} />
            ))}
        </div>
      ))}
    </div>
  );
}
