import type { GameType, Level } from "@/app/games/types";
import { apiRequest } from "./api";

const BASE = "/games";

export type GameAttemptStatus =
  | "ready"
  | "in_progress"
  | "paused"
  | "completed"
  | "failed"
  | "abandoned";

export type GameAttemptEndReason =
  | "success"
  | "out_of_lives"
  | "user_exit"
  | "restarted"
  | "expired"
  | "superseded";

export type FinishedGameResult = "completed" | "failed";

export interface GameAttempt {
  id: string;
  gameType: GameType;
  level: Level;
  status: GameAttemptStatus;
  endReason: GameAttemptEndReason | null;
  stateVersion: number;
  score: number;
  livesRemaining: number;
  firstAttemptCorrectCount: number;
  currentQuestionOrdinal: number;
  totalQuestionCount: number;
  activeDurationMs: number;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  lastActivityAt: string;
  serverTime: string;
}

export interface GameOption {
  id: string;
  label: string;
}

export interface ChoiceAnswer {
  kind: "choice";
  optionId: string;
}

export interface ScaleAnswer {
  kind: "scale";
  rootOptionId: string;
  qualityOptionId: string;
}

export interface NumericAnswer {
  kind: "numeric";
  value: string;
}

export interface LettersAnswer {
  kind: "letters";
  values: string[];
}

export type GameAnswer =
  | ChoiceAnswer
  | ScaleAnswer
  | NumericAnswer
  | LettersAnswer;

export interface ChoiceAnswerInput {
  kind: "choice";
  optionSetId: string;
  options: GameOption[];
}

export interface ScaleAnswerInput {
  kind: "scale";
  rootOptionSetId: string;
  rootOptions: GameOption[];
  qualityOptionSetId: string;
  qualityOptions: GameOption[];
}

export interface NumericAnswerInput {
  kind: "numeric";
  digitsOnly: true;
  minimumLength: number;
  maximumLength: number;
  normalization: "strip_leading_zeros_zero_if_all_zeros";
}

export interface LettersAnswerInput {
  kind: "letters";
  allowedValues: string[];
  blankCount: number;
}

export type GameAnswerInput =
  | ChoiceAnswerInput
  | ScaleAnswerInput
  | NumericAnswerInput
  | LettersAnswerInput;

export interface GameQuestionPrompt {
  text: string;
  imageUrl: string;
  sentence?: string | null;
  title?: string;
  notePosition?: string | number;
}

export interface GameQuestionResolution {
  status: "pending" | "resolved";
  submittedWrongAnswers: GameAnswer[];
}

export interface PublicGameQuestion {
  attemptQuestionId: string;
  ordinal: number;
  sourceDifficulty: Level;
  prompt: GameQuestionPrompt;
  answerInput: GameAnswerInput;
  resolution: GameQuestionResolution;
}

export interface GameLevelBestAttempt {
  score: number;
  durationMs: number;
  result: FinishedGameResult;
  completedAt: string;
}

export interface GameCatalogLevel {
  level: Level;
  unlocked: boolean;
  completed: boolean;
  bestAttempt: GameLevelBestAttempt | null;
}

export interface GameCatalogEntry {
  gameType: GameType;
  displayName: string;
  levels: GameCatalogLevel[];
}

export interface GamesCatalogResponse {
  games: GameCatalogEntry[];
}

export interface ReplaceActiveAttempt {
  attemptId: string;
  expectedStateVersion: number;
}

export interface CreateGameAttemptRequest {
  gameType: GameType;
  level: Level;
  replaceActiveAttempt?: ReplaceActiveAttempt;
}

export interface GameAttemptResponse {
  attempt: GameAttempt;
}

export interface StartedGameAttemptResponse extends GameAttemptResponse {
  questions: PublicGameQuestion[];
}

export interface SubmitGameAnswerRequest {
  attemptQuestionId: string;
  expectedStateVersion: number;
  answer: GameAnswer;
}

export interface SubmitGameAnswerResponse {
  submissionId: string;
  idempotentReplay: boolean;
  correct: boolean;
  firstAttemptCorrect: boolean;
  attempt: GameAttempt;
  questionResolution: GameQuestionResolution & {
    attemptQuestionId: string;
  };
}

export interface AcceptedGameSubmission {
  submissionId: string;
  answer: GameAnswer;
  correct: boolean;
  firstSubmission: boolean;
  submittedAt: string;
}

export interface ReviewedGameQuestion {
  attemptQuestionId: string;
  ordinal: number;
  catalogQuestionId: string;
  catalogQuestionVersion: number;
  sourceDifficulty: Level;
  prompt: GameQuestionPrompt;
  answerInput: GameAnswerInput;
  firstAttemptCorrect: boolean;
  resolutionStatus: "pending" | "resolved";
  acceptedSubmissions: AcceptedGameSubmission[];
  wrongAnswers: GameAnswer[];
  correctAnswer: GameAnswer;
  correctAnswerLabels: string[];
}

export interface GameAttemptReviewResponse extends GameAttemptResponse {
  questions: ReviewedGameQuestion[];
}

export interface MostPlayedGameReport {
  rank: number;
  gameType: GameType;
  displayName: string;
  attemptCount: number;
}

export interface BestScoreGameReport {
  rank: number;
  gameType: GameType;
  displayName: string;
  score: number;
  level: Level;
  durationSeconds: number;
  result: FinishedGameResult;
  completedAt: string;
}

export interface FastestGameReport {
  rank: number;
  gameType: GameType;
  displayName: string;
  level: Level;
  durationSeconds: number;
  completedAt: string;
}

export interface GamesReportResponse {
  averageScore: number | null;
  finishedAttemptCount: number;
  mostPlayed: MostPlayedGameReport[];
  bestScores: BestScoreGameReport[];
  fastestSuccessfulTimes: FastestGameReport[];
  generatedAt: string;
}

export interface GamesMutationOptions {
  idempotencyKey: string;
}

export const createGamesIdempotencyKey = (): string => crypto.randomUUID();

export const isGameAttempt = (value: unknown): value is GameAttempt => {
  if (typeof value !== "object" || value === null) return false;

  const attempt = value as Partial<GameAttempt>;
  return (
    typeof attempt.id === "string" &&
    typeof attempt.gameType === "string" &&
    typeof attempt.level === "string" &&
    typeof attempt.status === "string" &&
    typeof attempt.stateVersion === "number" &&
    typeof attempt.score === "number" &&
    typeof attempt.livesRemaining === "number" &&
    typeof attempt.currentQuestionOrdinal === "number" &&
    typeof attempt.totalQuestionCount === "number" &&
    typeof attempt.activeDurationMs === "number"
  );
};

const attemptPath = (attemptId: string, operation: string): string =>
  `${BASE}/attempts/${encodeURIComponent(attemptId)}/${operation}`;

const mutate = <T>(
  path: string,
  body: unknown,
  { idempotencyKey }: GamesMutationOptions,
): Promise<T> =>
  apiRequest<T>(path, {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(body),
  });

export const gamesApi = {
  getCatalog: (): Promise<GamesCatalogResponse> =>
    apiRequest<GamesCatalogResponse>(`${BASE}/catalog`, { cache: "no-store" }),

  createAttempt: (
    request: CreateGameAttemptRequest,
    options: GamesMutationOptions,
  ): Promise<GameAttemptResponse> =>
    mutate<GameAttemptResponse>(`${BASE}/attempts`, request, options),

  startAttempt: (
    attemptId: string,
    expectedStateVersion: number,
    options: GamesMutationOptions,
  ): Promise<StartedGameAttemptResponse> =>
    mutate<StartedGameAttemptResponse>(
      attemptPath(attemptId, "start"),
      { expectedStateVersion },
      options,
    ),

  submitAnswer: (
    attemptId: string,
    request: SubmitGameAnswerRequest,
    options: GamesMutationOptions,
  ): Promise<SubmitGameAnswerResponse> =>
    mutate<SubmitGameAnswerResponse>(
      attemptPath(attemptId, "answers"),
      request,
      options,
    ),

  pauseAttempt: (
    attemptId: string,
    expectedStateVersion: number,
    options: GamesMutationOptions,
  ): Promise<GameAttemptResponse> =>
    mutate<GameAttemptResponse>(
      attemptPath(attemptId, "pause"),
      { expectedStateVersion },
      options,
    ),

  continueAttempt: (
    attemptId: string,
    expectedStateVersion: number,
    options: GamesMutationOptions,
  ): Promise<GameAttemptResponse> =>
    mutate<GameAttemptResponse>(
      attemptPath(attemptId, "continue"),
      { expectedStateVersion },
      options,
    ),

  abandonAttempt: (
    attemptId: string,
    expectedStateVersion: number,
    options: GamesMutationOptions,
  ): Promise<GameAttemptResponse> =>
    mutate<GameAttemptResponse>(
      attemptPath(attemptId, "abandon"),
      { expectedStateVersion },
      options,
    ),

  restartAttempt: (
    attemptId: string,
    expectedStateVersion: number,
    options: GamesMutationOptions,
  ): Promise<StartedGameAttemptResponse> =>
    mutate<StartedGameAttemptResponse>(
      attemptPath(attemptId, "restart"),
      { expectedStateVersion },
      options,
    ),

  getAttemptReview: (attemptId: string): Promise<GameAttemptReviewResponse> =>
    apiRequest<GameAttemptReviewResponse>(attemptPath(attemptId, "review"), {
      cache: "no-store",
    }),

  getReport: (): Promise<GamesReportResponse> =>
    apiRequest<GamesReportResponse>(`${BASE}/reports/me`, {
      cache: "no-store",
    }),
};
