"use client";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useSetAtom, useAtom } from "jotai";
import GameCard from "@/components/games/GameCard";
import LevelCard, { type DifficultyLevel } from "@/components/games/LevelCard";
import Report from "../Report/Report";
import { formatTime, useGameTimer } from "@/utils/useGameTimer";
import {
  appStateAtom,
  gameStateAtom,
  loadingStateAtom,
  quizStateAtom,
  scoreAtom,
  livesAtom,
  questionAtom,
  levelStateAtom,
} from "@/store/game-atoms";
import {
  completedLevelsAtom,
  highScoresAtom,
  playCountsAtom,
  fastestTimesAtom,
  scoreSummaryAtom
} from "@/utils/stores";

// Imports from types and utils using correct relative paths
import type { GameType, Level, Question, LevelKey } from "../../types";
import { getQuestions } from "../../utils/questions";
import { useBackgroundMusic } from "../../utils/useBackgroundMusic";

import ChordOptions from "../../components/QuizSection/Options/ChordOptions/ChordOptions";
import IntervalOptions from "../../components/QuizSection/Options/IntervalOptions/IntervalOptions";
import KeyOptions from "../../components/QuizSection/Options/KeyOptions/KeyOptions";
import LedgerOptions from "../../components/QuizSection/Options/LedgerOptions/LedgerOptions";
import MajorMinorOptions from "../../components/QuizSection/Options/MajorMinorOptions/MajorMinorOptions";
import MathOptions from "../../components/QuizSection/Options/MathOptions/MathOptions";
import NoteOptions from "../../components/QuizSection/Options/NoteOptions/NoteOptions";
import ReadingOptions from "../../components/QuizSection/Options/ReadingOptions/ReadingOptions";
import BackendGameOptions from "../../components/QuizSection/Options/BackendGameOptions";
import { Droppable } from "../../components/QuizSection/Options/ReadingOptions/Droppable";
import {
  DndContext,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import ScaleOptions from "../../components/QuizSection/Options/ScaleOptions/ScaleOptions";
import GamesTabSwitcher, { type GamesTab } from "@/components/games/GamesTabSwitcher/GamesTabSwitcher";
import GameBreakIntro from "@/components/games/GameBreakIntro";
import {
  createGamesIdempotencyKey,
  gamesApi,
  isGameAttempt,
  type GameCatalogLevel,
  type GameAttempt,
  type GamesCatalogResponse,
  type PublicGameQuestion,
  type GameAnswer,
  type ReplaceActiveAttempt,
  type GameAttemptReviewResponse,
} from "@/lib/api/gamesService";
import { ApiError } from "@/lib/api/api";

import "./Home.scss";

// Correct PNG paths from public/games folder
const NoteIdentification = "/games/NoteIdentification.png";
const ScaleIdentification = "/games/ScaleIdentification.png";
const VirtualInstrument = "/games/VirtualInstrument.png";
const MajorMinor = "/games/MajorMinor.png";
const LedgerLine = "/games/Ledgerline.png";
const KeySignature = "/games/Key Signature.png";
const IntervalIdentification = "/games/Interval identification.png";
const ChordIdentification = "/games/ChordIdentification.png";

const GAME_CARDS: ReadonlyArray<{
  gameType: GameType;
  icon: string;
  title: string;
  introTitle: string;
  tips: string;
}> = [
  {
    gameType: "note",
    icon: NoteIdentification,
    title: "Note identification",
    introTitle: "Note Identification Game",
    tips: "Identify the note on the staff",
  },
  {
    gameType: "chord",
    icon: ChordIdentification,
    title: "Chord identification",
    introTitle: "Chord Identification Game",
    tips: "Identify the chord on the staff",
  },
  {
    gameType: "key",
    icon: KeySignature,
    title: "Key Signature identification",
    introTitle: "Key Signature Identification Game",
    tips: "Identify key signatures",
  },
  {
    gameType: "major-minor",
    icon: MajorMinor,
    title: "Major-minor identification",
    introTitle: "Major-minor Identification Game",
    tips: "Identify major/minor chords",
  },
  {
    gameType: "ledger",
    icon: LedgerLine,
    title: "Ledger line addition",
    introTitle: "Ledger Line Addition Game",
    tips: "Identify notes on ledger lines",
  },
  {
    gameType: "math",
    icon: VirtualInstrument,
    title: "Music x Math",
    introTitle: "Music x Math Game",
    tips: "Count beats, notes, and rests",
  },
  {
    gameType: "scale",
    icon: ScaleIdentification,
    title: "Scale identification",
    introTitle: "Scale Identification Game",
    tips: "Identify musical scales",
  },
  {
    gameType: "interval",
    icon: IntervalIdentification,
    title: "Interval identification",
    introTitle: "Interval Identification Game",
    tips: "Identify pitch intervals",
  },
  {
    gameType: "reading",
    icon: VirtualInstrument,
    title: "Music is Reading",
    introTitle: "Music is Reading Game",
    tips: "Find the missing letters",
  },
];

// Background & Character Assets
const yellowMascot = "/games/Character_Loading.svg";
const mascotShadow = "/games/Character_Ellipse.svg";
const purpleSpotlightBeam = "/games/HomePageLight.svg";
const musicStand = "/games/Music_stand.svg";
const musicStandDeskview = "/games/Music_Stand_Deskview.png";
const welcomeCat = "/games/Welcome_Character.svg";
const cryingCat = "/games/cryingCat.svg";
const happyCat = "/games/happyCat.svg"
const successCharacter = "/games/Affirmation_Success_Character.svg";
const mainBanner = "/games/Banner.png";

// Gameplay Control SVGs
const accessibilityIcon = "/games/Accessibility.svg";
const volumeIcon = "/games/gameVolume.svg"
const expandIcon = "/games/gameExpand.svg"
const minimizeIcon = "/games/gameMinimize.svg"
const redCloseIcon = "/games/gameRedClose.svg"
const timerIcon = "/games/Timer.svg";
const scoreIcon = "/games/Score.svg";
const pauseIcon = "/games/Pause1.svg";
const resumeIcon = "/games/Resume.svg";
const restartIcon = "/games/Restart1.svg";
const trebleClefIcon = "/games/MusicSymbol.png";
const lifeIcon = "/games/gameLifeFilled.svg"
const missingLifeIcon = "/games/gameLifeStroked.svg"
const prevIcon = "/games/gamePaginationPrevIcon.svg"
const nextIcon = "/games/gamePaginationNextIcon.svg"

// Accessibility Options Images
const fontSizeImg = "/games/Fontsize.png";
const colorImg = "/games/Color.png";
const linksImg = "/games/Links.png";
const speechImg = "/games/Speech.png";

// Game End Screen Button Icons
const gamesIcon = "/games/gameEndGamesIcon.svg";
const lessonIcon = "/games/gameEndLessonIcon.svg";
const playAgainIcon = "/games/gameEndPlayAgainIcon.svg";
const reviewIcon = "/games/gameEndReviewIcon.svg";

type GameFlowStage =
  | "dashboard"
  | "banner"
  | "welcome"
  | "rockstar_msg"
  | "levels"
  | "loading_screen"
  | "stage_start_1"
  | "stage_start_2"
  | "stage_start_3"
  | "active_game"
  | "game_finished"
  | "reviewing";

type AttemptSetupStatus = "idle" | "creating" | "ready" | "starting" | "started";

interface PendingCreateAttempt {
  level: DifficultyLevel;
  replaceActiveAttempt?: ReplaceActiveAttempt;
  idempotencyKey: string;
}

// The level a finished game unlocks next; Hard is the last one
const NEXT_LEVEL: Record<DifficultyLevel, DifficultyLevel | null> = {
  easy: "medium",
  medium: "hard",
  hard: null,
};

// How long the Correct / Wrong popover shows before it hides itself
const FEEDBACK_MS = 1500;

// How many upcoming question images to fetch ahead of the player
const PRELOAD_AHEAD = 2;

// Accessibility is turned off until the feature is ready
const IS_ACCESSIBILITY_ENABLED = false;

const toLevelCardRecord = (level: GameCatalogLevel | undefined) => {
  if (!level?.bestAttempt) return undefined;

  return {
    score: level.bestAttempt.score,
    timeSeconds: Math.floor(level.bestAttempt.durationMs / 1000),
    date: level.bestAttempt.completedAt,
  };
};

// Music is Reading: a letter lands on the blank under the mouse. If the mouse isn't over one
// (or there's no mouse, as when dragging with the keyboard), it lands on the blank it overlaps most.
const dropOnBlankUnderPointer: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args);
  return underPointer.length > 0 ? underPointer : rectIntersection(args);
};

const FULL_NOTE_ROWS: string[][] = [
  ["C", "D", "E", "F", "G", "A", "B"],
  ["C#", "D#", "E#", "F#", "G#", "A#", "B#"],
  ["Cb", "Db", "Eb", "Fb", "Gb", "Ab", "Bb"],
];

export default function Home() {
  const setAppState = useSetAtom(appStateAtom);
  const setGameState = useSetAtom(gameStateAtom);
  const setLevelState = useSetAtom(levelStateAtom);
  const [flowStage, setFlowStage] = useState<GameFlowStage>("dashboard");
  const [selectedGameTitle, setSelectedGameTitle] = useState("Note Identification Game");
  const [selectedGameKey, setSelectedGameKey] = useState<GameType>("note");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | null>(null);
  const [activeTab, setActiveTab] = useState<GamesTab>("dashboard");
  const setLoadingState = useSetAtom(loadingStateAtom);
  const setQuizState = useSetAtom(quizStateAtom);
  const [score, setScore] = useAtom(scoreAtom);
  const [lives, setLives] = useAtom(livesAtom);
  const [questionIndex, setQuestionIndex] = useAtom(questionAtom);

  const [, setHighScores] = useAtom(highScoresAtom);
  const [, setCompletedLevels] = useAtom(completedLevelsAtom);
  const setPlayCounts = useSetAtom(playCountsAtom);
  const setFastestTimes = useSetAtom(fastestTimesAtom);
  const setScoreSummary = useSetAtom(scoreSummaryAtom);

  const [catalog, setCatalog] = useState<GamesCatalogResponse | null>(null);
  const [catalogStatus, setCatalogStatus] = useState<"loading" | "ready" | "error">("loading");
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [authoritativeAttempt, setAuthoritativeAttempt] = useState<GameAttempt | null>(null);
  const [attemptSetupStatus, setAttemptSetupStatus] = useState<AttemptSetupStatus>("idle");
  const [attemptSetupError, setAttemptSetupError] = useState<string | null>(null);
  const [attemptErrorOperation, setAttemptErrorOperation] = useState<"create" | "start" | null>(null);
  const [conflictingAttempt, setConflictingAttempt] = useState<GameAttempt | null>(null);
  const [introComplete, setIntroComplete] = useState(false);
  const pendingCreateAttemptRef = useRef<PendingCreateAttempt | null>(null);
  const startIdempotencyKeyRef = useRef<string | null>(null);
  const startRequestInFlightRef = useRef(false);
  const [backendQuestions, setBackendQuestions] = useState<PublicGameQuestion[]>([]);
  const [attemptReview, setAttemptReview] = useState<GameAttemptReviewResponse | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [answerPending, setAnswerPending] = useState(false);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [answerRetryAvailable, setAnswerRetryAvailable] = useState(false);
  const pendingAnswerRef = useRef<{
    answer: GameAnswer;
    idempotencyKey: string;
    attemptId: string;
    attemptQuestionId: string;
  } | null>(null);

  const loadCatalog = useCallback(async () => {
    setCatalogStatus("loading");
    setCatalogError(null);

    try {
      const response = await gamesApi.getCatalog();
      setCatalog(response);
      setCatalogStatus("ready");
    } catch (error) {
      setCatalog(null);
      setCatalogStatus("error");
      setCatalogError(
        error instanceof Error
          ? error.message
          : "We couldn't load your game progress. Please try again.",
      );
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  // Gameplay Control States
  const [volume, setVolume] = useState<number>(80);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<"correct" | "wrong" | null>(null);
  // Wrong picks for the current question; they stay red until the right answer is chosen
  const [wrongOptions, setWrongOptions] = useState<string[]>([]);
  // Answers given this run, by question number; answered questions are shown read-only
  // correct is null for the question that ended the game (its wrong picks are kept for Review)
  const [answers, setAnswers] = useState<Record<number, { correct: string | null; wrong: string[] }>>({});
  // Pending popover timer (correct: advance, wrong: hide or game over); cleared whenever the question changes
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // What the pending popover timer will do and when, so Pause can stop it and Resume restart it with the time left
  // (while paused, feedbackEndsAtRef holds the time left instead of the end time)
  const feedbackActionRef = useRef<(() => void) | null>(null);
  const feedbackEndsAtRef = useRef<number>(0);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [lifecyclePending, setLifecyclePending] = useState(false);
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);
  const [overlayInitiatedPause, setOverlayInitiatedPause] = useState(false);

  // Modal Control States
  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [showRestartModal, setShowRestartModal] = useState<boolean>(false);
  // Bumped on every restart so option components with their own state (ScaleOptions' selected note) start fresh
  const [restartCount, setRestartCount] = useState<number>(0);
  const [showAccessibilityModal, setShowAccessibilityModal] = useState<boolean>(false);

  // Accessibility Option States
  const [textSizeStep, setTextSizeStep] = useState<number>(1);
  const [isColorActive, setIsColorActive] = useState<boolean>(false);
  const [isLinksActive, setIsLinksActive] = useState<boolean>(false);
  const [isSpeechActive, setIsSpeechActive] = useState<boolean>(false);

  // Keyboard shortcut Ctrl+U for accessibility modal
  useEffect(() => {
    if (!IS_ACCESSIBILITY_ENABLED) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();
        setShowAccessibilityModal((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Stage Transitions
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    switch (flowStage) {
      case "banner":
        timer = setTimeout(() => setFlowStage("welcome"), 1000);
        break;
      case "welcome":
        timer = setTimeout(() => setFlowStage("rockstar_msg"), 1000);
        break;
      case "rockstar_msg":
        timer = setTimeout(() => setFlowStage("levels"), 1500);
        break;
      case "loading_screen":
        timer = setTimeout(() => setFlowStage("stage_start_1"), 3300);
        break;
      case "stage_start_1":
        timer = setTimeout(() => setFlowStage("stage_start_2"), 1200);
        break;
      case "stage_start_2":
        timer = setTimeout(() => setFlowStage("stage_start_3"), 1200);
        break;
      case "stage_start_3":
        timer = setTimeout(() => setIntroComplete(true), 1200);
        break;
      default:
        break;
    }
    return () => clearTimeout(timer);
  }, [flowStage]);

  // The clock and the music only run while a game is on screen with nothing covering it
  const isGameRunning =
    flowStage === "active_game" &&
    !isPaused &&
    !showExitModal &&
    !showRestartModal &&
    !showAccessibilityModal;

  useBackgroundMusic(flowStage === "active_game", isGameRunning, volume);

  // Game Active Timer
  const [timerSeconds, setTimerSeconds] = useGameTimer(isGameRunning);
  const [serverClockNow, setServerClockNow] = useState(() => Date.now());

  useEffect(() => {
    if (!authoritativeAttempt || authoritativeAttempt.status !== "in_progress") {
      setServerClockNow(Date.now());
      return;
    }
    const timer = setInterval(() => setServerClockNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [authoritativeAttempt]);

  const displayTimerSeconds = authoritativeAttempt
    ? Math.floor((authoritativeAttempt.activeDurationMs + (
        authoritativeAttempt.status === "in_progress"
          ? Math.max(0, serverClockNow - Date.parse(authoritativeAttempt.serverTime))
          : 0
      )) / 1000)
    : timerSeconds;

  useEffect(() => {
    if (
      flowStage !== "stage_start_3" ||
      !introComplete ||
      attemptSetupStatus !== "ready" ||
      attemptErrorOperation === "start" ||
      !authoritativeAttempt ||
      startRequestInFlightRef.current
    ) {
      return;
    }

    startRequestInFlightRef.current = true;
    setAttemptSetupStatus("starting");
    const idempotencyKey =
      startIdempotencyKeyRef.current ?? createGamesIdempotencyKey();
    startIdempotencyKeyRef.current = idempotencyKey;

    void gamesApi
      .startAttempt(authoritativeAttempt.id, authoritativeAttempt.stateVersion, {
        idempotencyKey,
      })
      .then((response) => {
        if (response.questions.length === 0) {
          throw new Error("The backend started the game without returning any questions.");
        }

        setAuthoritativeAttempt(response.attempt);
        setBackendQuestions(response.questions);
        setScore(response.attempt.score);
        setLives(response.attempt.livesRemaining);
        setAttemptSetupStatus("started");
        setAttemptSetupError(null);
        setAttemptErrorOperation(null);
        setFlowStage("active_game");
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.code) {
          startIdempotencyKeyRef.current = null;
          if (isGameAttempt(error.currentAttempt)) {
            setAuthoritativeAttempt(error.currentAttempt);
          }
        }
        setAttemptSetupStatus("ready");
        setAttemptErrorOperation("start");
        setAttemptSetupError(
          error instanceof Error
            ? error.message
            : "We couldn't start this game. Please try again.",
        );
      })
      .finally(() => {
        startRequestInFlightRef.current = false;
      });
  }, [
    attemptErrorOperation,
    attemptSetupStatus,
    authoritativeAttempt,
    flowStage,
    introComplete,
    setLives,
    setScore,
  ]);

  // true once this game's results are saved, so Review → back to results doesn't save them again
  const resultsSavedRef = useRef<boolean>(false);

  // Save the play count, score summary, high score, completion and fastest time when a game finishes
  useEffect(() => {
    if (flowStage !== "game_finished" || !selectedLevel || resultsSavedRef.current) return;
    resultsSavedRef.current = true;

    setPlayCounts((all) => ({
      ...all,
      [selectedGameKey]: (all[selectedGameKey] ?? 0) + 1,
    }));

    setScoreSummary((summary) => ({
      total: summary.total + score,
      count: summary.count + 1,
    }));

    const key: LevelKey = `${selectedGameKey}:${selectedLevel}`;
    setHighScores((all) => {
      const prev = all[key];
      const beatsPrevious =
        !prev || score > prev.score || (score === prev.score && displayTimerSeconds < prev.timeSeconds);

      if (!beatsPrevious) return all;
      return {
        ...all,
        [key]: { score, timeSeconds: displayTimerSeconds, date: new Date().toISOString() },
      };
    });
    // Finishing with lives left completes the level and can set a fastest time; a later
    // game over never undoes either
    if (lives > 0) {
      setCompletedLevels((all) => ({ ...all, [key]: true }));

      setFastestTimes((all) => {
        const prevTime = all[key];
        if (prevTime !== undefined && prevTime <= displayTimerSeconds) return all;
        return { ...all, [key]: displayTimerSeconds };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowStage]);

  // Warm the browser cache for the next few questions so their images show without a delay
  useEffect(() => {
    for (let i = 0; i < PRELOAD_AHEAD; i++) {
      const backendUpcoming = backendQuestions[questionIndex + i];
      const legacyUpcoming = questions[questionIndex + i];
      const imageUrl = backendUpcoming?.prompt.imageUrl ?? legacyUpcoming?.questionImage;
      if (!imageUrl) break;
      if (imageUrl) {
        const img = new Image();
        img.src = imageUrl;
      }
    }
  }, [backendQuestions, questions, questionIndex]);

  const selectedCatalogGame = catalog?.games.find((game) => game.gameType === selectedGameKey);
  const selectedCatalogLevels = selectedCatalogGame?.levels ?? [];

  const createAttemptForLevel = async (pendingAttempt: PendingCreateAttempt) => {
    pendingCreateAttemptRef.current = pendingAttempt;
    setAttemptSetupStatus("creating");
    setAttemptSetupError(null);
    setAttemptErrorOperation(null);

    try {
      const response = await gamesApi.createAttempt(
        {
          gameType: selectedGameKey,
          level: pendingAttempt.level,
          ...(pendingAttempt.replaceActiveAttempt
            ? { replaceActiveAttempt: pendingAttempt.replaceActiveAttempt }
            : {}),
        },
        { idempotencyKey: pendingAttempt.idempotencyKey },
      );

      const loadedQuestions = getQuestions(selectedGameKey, pendingAttempt.level as Level) || [];
      setQuestions(loadedQuestions);
      setAuthoritativeAttempt(response.attempt);
      setBackendQuestions([]);
      startIdempotencyKeyRef.current = null;
      pendingCreateAttemptRef.current = null;
      setConflictingAttempt(null);
      setAttemptSetupStatus("ready");
      resultsSavedRef.current = false;
      setLevelState(pendingAttempt.level);
      setSelectedLevel(pendingAttempt.level);
      setLoadingState("loading");
      setQuizState("quiz");
      setScore(response.attempt.score);
      setLives(response.attempt.livesRemaining);
      goToQuestion(1);
      setAnswers({});
      setTimerSeconds(0);
      setIsPaused(false);
      setIntroComplete(false);
      setFlowStage("loading_screen");
    } catch (error) {
      setAttemptSetupStatus("idle");

      if (
        error instanceof ApiError &&
        error.code === "ACTIVE_ATTEMPT_EXISTS" &&
        isGameAttempt(error.currentAttempt)
      ) {
        setConflictingAttempt(error.currentAttempt);
        setAttemptSetupError(null);
        setAttemptErrorOperation(null);
        return;
      }

      if (error instanceof ApiError && error.code && pendingCreateAttemptRef.current) {
        pendingCreateAttemptRef.current = {
          ...pendingCreateAttemptRef.current,
          idempotencyKey: createGamesIdempotencyKey(),
        };
      }

      setAttemptErrorOperation("create");
      setAttemptSetupError(
        error instanceof Error
          ? error.message
          : "We couldn't create this game. Please try again.",
      );
    }
  };

  const handleSelectGame = (gameKey: GameType, title: string) => {
    if (catalogStatus !== "ready" || !catalog?.games.some((game) => game.gameType === gameKey)) {
      return;
    }

    setGameState(gameKey as unknown as Parameters<typeof setGameState>[0]);
    setSelectedGameTitle(title);
    setSelectedGameKey(gameKey);
    setSelectedAnswer(null);
    setAnswerStatus(null);
    setWrongOptions([]);
    setAttemptSetupError(null);
    setAttemptErrorOperation(null);
    setConflictingAttempt(null);
    setFlowStage("banner");
  };

  const handleSelectLevel = (level: DifficultyLevel) => {
    if (!selectedCatalogLevels.find((catalogLevel) => catalogLevel.level === level)?.unlocked) return;
    if (attemptSetupStatus === "creating" || attemptSetupStatus === "starting") return;

    void createAttemptForLevel({
      level,
      idempotencyKey: createGamesIdempotencyKey(),
    });
  };

  const currentBackendQuestion = backendQuestions.find(
    (question) => question.ordinal === questionIndex,
  );
  const currentReviewedQuestion = attemptReview?.questions.find(
    (question) => question.ordinal === questionIndex,
  );
  const legacyCurrentQuestion =
    questions.length > 0 ? questions[(questionIndex - 1) % questions.length] : null;
  const currentQuestion: Question | null = currentBackendQuestion
    ? {
        questionImage: currentBackendQuestion.prompt.imageUrl,
        correctOption: "",
        sentence: currentBackendQuestion.prompt.sentence ?? undefined,
        title: currentBackendQuestion.prompt.title,
        questionText: currentBackendQuestion.prompt.text,
        notePosition: currentBackendQuestion.prompt.notePosition,
        level: currentBackendQuestion.sourceDifficulty,
      }
    : legacyCurrentQuestion;
  const totalQuestionCount = backendQuestions.length || questions.length || 8;
  const savedAnswer = answers[questionIndex];
  const isReviewing = flowStage === "reviewing";
  // In Review, questions never answered correctly still show their right answer
  const reviewCorrectAnswer = isReviewing ? currentQuestion?.correctOption || currentQuestion?.answer || null : null;

  // Music is Reading draws its SVG inline, so hovering a blank can highlight the note tagged with the same data-blank
  const [readingSvg, setReadingSvg] = useState<string | null>(null);
  const readingImage = selectedGameKey === "reading" ? currentQuestion?.questionImage : undefined;

  useEffect(() => {
    setReadingSvg(null); // don't show the last question's notes while this one loads
    if (!readingImage) return;

    let cancelled = false; // set when the question changes before this fetch finishes
    fetch(readingImage)
      .then((response) => (response.ok ? response.text() : Promise.reject(response.status)))
      .then((svg) => {
        if (!cancelled) setReadingSvg(svg);
      })
      .catch(() => {
        // Falls back to the <img>: the notes still show, they just don't highlight
      });

    return () => {
      cancelled = true;
    };
  }, [readingImage]);

  // Keep the same { __html } object between renders. This React rebuilds the SVG whenever it gets a new
  // object, even with the same markup, so a fresh one on every timer tick made the hovered note flash.
  const readingSvgMarkup = useMemo(() => (readingSvg ? { __html: readingSvg } : null), [readingSvg]);

  // Music is Reading: the letter dropped into each blank, by the blank's index
  const [blankLetters, setBlankLetters] = useState<Record<number, string>>({});

  // Empty the blanks on every new question and on Restart
  useEffect(() => {
    setBlankLetters({});
  }, [questionIndex, restartCount]);

  // A letter (id "draggable-C") was dropped. If it landed on a blank (id "blank-2"), put it there.
  // Letters aren't used up, so the same one can fill several blanks.
  const handleLetterDrop = ({ active, over }: DragEndEvent) => {
    if (!over || !String(over.id).startsWith("blank-")) return;
    const blank = Number(String(over.id).replace("blank-", ""));
    const letter = String(active.id).replace("draggable-", "");
    setBlankLetters((prev) => ({ ...prev, [blank]: letter }));
  };

  // Music is Reading answers are the missing letters, lowercase and comma-separated, e.g. "a,f,e"
  const readingBlankCount =
    currentBackendQuestion?.answerInput.kind === "letters"
      ? currentBackendQuestion.answerInput.blankCount
      : selectedGameKey === "reading" && currentQuestion?.sentence
        ? currentQuestion.sentence.split("_").length - 1
        : 0;
  // A question that can't be changed anymore shows saved letters instead of the player's (which reset on every
  // question): answered right → that answer; in Review → the right answer
  const savedReadingAnswer = savedAnswer?.correct ?? reviewCorrectAnswer ?? null;
  const savedReadingLetters = savedReadingAnswer?.split(",");
  // The letter showing in each blank, lowercase (undefined while empty)
  const readingLetters = Array.from({ length: readingBlankCount }, (_, index) =>
    savedReadingLetters ? savedReadingLetters[index] : blankLetters[index]?.toLowerCase()
  );
  // Every blank turns green: just answered right, or showing a saved right answer
  const readingShowsCorrect =
    !currentBackendQuestion &&
    (answerStatus === "correct" ||
      (!!savedReadingAnswer && savedReadingAnswer === currentQuestion?.correctOption));
  // What the Submit button sends: null until every blank has a letter
  const readingAnswer =
    readingBlankCount > 0 && readingLetters.every(Boolean) ? readingLetters.join(",") : null;
  const readingCorrectLetters = currentBackendQuestion
    ? []
    : (currentQuestion?.correctOption ?? "").split(",");
  // The latest wrong answer's letters. A blank is marked wrong while it still holds the wrong letter it had
  // then, so the mark goes away as soon as the player changes it.
  const backendReadingWrongs = currentBackendQuestion?.resolution.submittedWrongAnswers.flatMap(
    (answer) => (answer.kind === "letters" ? [answer.values.join(",")] : []),
  );
  const readingWrongs = backendReadingWrongs ?? savedAnswer?.wrong ?? wrongOptions;
  const lastWrongLetters = readingWrongs.length > 0 ? readingWrongs[readingWrongs.length - 1].split(",") : [];
  const isBlankWrong = (index: number) =>
    !!readingLetters[index] &&
    readingLetters[index] === lastWrongLetters[index] &&
    (!!currentBackendQuestion || readingLetters[index] !== readingCorrectLetters[index]);

  // Same for every game: no changes once answered, in Review, while the Wrong popover is up, or while paused
  // Backend questions are now rendered from their public metadata. Phase 5 replaces this
  // temporary guard with answer-request pending state when authoritative submission is connected.
  const optionsLocked =
    answerPending ||
    (!!currentBackendQuestion && !answerError) ||
    isReviewing ||
    !!savedAnswer ||
    answerStatus === "wrong" ||
    isPaused;

  // Clicking a filled blank takes its letter out
  const removeBlankLetter = (index: number) => {
    setBlankLetters((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  // TODO: remove once game testing is complete!
  // useEffect(() => {
  //   console.log('questions.length', questions.length)
  //   console.log("currentQuestion", questionIndex, currentQuestion);
  // }, [questionIndex, currentQuestion]);

  const easyLevel = selectedCatalogLevels.find((level) => level.level === "easy");
  const mediumLevel = selectedCatalogLevels.find((level) => level.level === "medium");
  const hardLevel = selectedCatalogLevels.find((level) => level.level === "hard");
  const easyRecord = toLevelCardRecord(easyLevel);
  const mediumRecord = toLevelCardRecord(mediumLevel);
  const hardRecord = toLevelCardRecord(hardLevel);

  const isEasyUnlocked = easyLevel?.unlocked ?? false;
  const isEasyCompleted = easyLevel?.completed ?? false;
  const isMediumUnlocked = mediumLevel?.unlocked ?? false;
  const isMediumCompleted = mediumLevel?.completed ?? false;
  const isHardUnlocked = hardLevel?.unlocked ?? false;
  const isHardCompleted = hardLevel?.completed ?? false;

  const availableGameTypes = new Set(catalog?.games.map((game) => game.gameType) ?? []);
  const availableGameCards = GAME_CARDS.filter((game) => availableGameTypes.has(game.gameType));

  const nextLevel = selectedLevel ? NEXT_LEVEL[selectedLevel] : null;
  const isNextLevelUnlocked = nextLevel
    ? selectedCatalogLevels.some((level) => level.level === nextLevel && level.unlocked)
    : false;

  const cancelFeedbackTimer = () => {
    if (feedbackTimeoutRef.current) {
      clearTimeout(feedbackTimeoutRef.current);
      feedbackTimeoutRef.current = null;
    }
    // Also forget the action, so Resume can't bring back a cancelled timer (e.g. Restart while paused)
    feedbackActionRef.current = null;
  };

  const startFeedbackTimer = (action: () => void, ms = FEEDBACK_MS) => {
    feedbackActionRef.current = action;
    feedbackEndsAtRef.current = Date.now() + ms;
    feedbackTimeoutRef.current = setTimeout(() => {
      feedbackTimeoutRef.current = null;
      feedbackActionRef.current = null;
      action();
    }, ms);
  };

  const runLifecycleMutation = async (
    operation: "pause" | "continue" | "abandon" | "restart",
  ) => {
    if (!authoritativeAttempt || lifecyclePending) return null;
    setLifecyclePending(true);
    setLifecycleError(null);
    const idempotencyKey = createGamesIdempotencyKey();
    try {
      const response = operation === "pause"
        ? await gamesApi.pauseAttempt(authoritativeAttempt.id, authoritativeAttempt.stateVersion, { idempotencyKey })
        : operation === "continue"
          ? await gamesApi.continueAttempt(authoritativeAttempt.id, authoritativeAttempt.stateVersion, { idempotencyKey })
          : operation === "abandon"
            ? await gamesApi.abandonAttempt(authoritativeAttempt.id, authoritativeAttempt.stateVersion, { idempotencyKey })
            : await gamesApi.restartAttempt(authoritativeAttempt.id, authoritativeAttempt.stateVersion, { idempotencyKey });
      setAuthoritativeAttempt(response.attempt);
      setScore(response.attempt.score);
      setLives(response.attempt.livesRemaining);
      return response;
    } catch (error) {
      if (error instanceof ApiError && isGameAttempt(error.currentAttempt)) {
        setAuthoritativeAttempt(error.currentAttempt);
        setScore(error.currentAttempt.score);
        setLives(error.currentAttempt.livesRemaining);
        setIsPaused(error.currentAttempt.status === "paused");
      }
      setLifecycleError(error instanceof Error ? error.message : "Game state could not be updated.");
      return null;
    } finally {
      setLifecyclePending(false);
    }
  };

  // Pausing stops feedback locally only after backend confirms the pause.
  const togglePause = async () => {
    if (!authoritativeAttempt) return;
    if (!isPaused && feedbackTimeoutRef.current) {
      clearTimeout(feedbackTimeoutRef.current);
      feedbackTimeoutRef.current = null;
      feedbackEndsAtRef.current = Math.max(0, feedbackEndsAtRef.current - Date.now());
    }
    const response = await runLifecycleMutation(isPaused ? "continue" : "pause");
    if (!response) return;
    if (isPaused && feedbackActionRef.current) {
      startFeedbackTimer(feedbackActionRef.current, feedbackEndsAtRef.current);
    }
    setIsPaused(response.attempt.status === "paused");
  };

  // Every question change goes through here so per-question state never carries over
  const goToQuestion = (index: number) => {
    cancelFeedbackTimer();
    setSelectedAnswer(null);
    setAnswerStatus(null);
    setWrongOptions([]);
    setQuestionIndex(index);
  };

  const handleBackendAnswer = async (answer: GameAnswer) => {
    if (!currentBackendQuestion || !authoritativeAttempt || answerPending || isPaused) return;

    setAnswerPending(true);
    setAnswerError(null);
    const existingPending = pendingAnswerRef.current;
    const pending = existingPending &&
      existingPending.attemptId === authoritativeAttempt.id &&
      existingPending.attemptQuestionId === currentBackendQuestion.attemptQuestionId &&
      JSON.stringify(existingPending.answer) === JSON.stringify(answer)
      ? existingPending
      : {
          answer,
          idempotencyKey: createGamesIdempotencyKey(),
          attemptId: authoritativeAttempt.id,
          attemptQuestionId: currentBackendQuestion.attemptQuestionId,
        };
    pendingAnswerRef.current = pending;
    try {
      const response = await gamesApi.submitAnswer(
        authoritativeAttempt.id,
        {
          attemptQuestionId: currentBackendQuestion.attemptQuestionId,
          expectedStateVersion: authoritativeAttempt.stateVersion,
          answer: pending.answer,
        },
        { idempotencyKey: pending.idempotencyKey },
      );

      pendingAnswerRef.current = null;
      setAnswerRetryAvailable(false);
      setAuthoritativeAttempt(response.attempt);
      setScore(response.attempt.score);
      setLives(response.attempt.livesRemaining);
      setBackendQuestions((previous) => previous.map((question) =>
        question.attemptQuestionId === response.questionResolution.attemptQuestionId
          ? { ...question, resolution: response.questionResolution }
          : question,
      ));

      const selectedLabel = answer.kind === "choice"
        ? currentBackendQuestion.answerInput.kind === "choice"
          ? currentBackendQuestion.answerInput.options.find((option) => option.id === answer.optionId)?.label ?? answer.optionId
          : answer.optionId
        : answer.kind === "scale"
          ? `${currentBackendQuestion.answerInput.kind === "scale" ? currentBackendQuestion.answerInput.rootOptions.find((option) => option.id === answer.rootOptionId)?.label ?? answer.rootOptionId : answer.rootOptionId} ${currentBackendQuestion.answerInput.kind === "scale" ? currentBackendQuestion.answerInput.qualityOptions.find((option) => option.id === answer.qualityOptionId)?.label ?? answer.qualityOptionId : answer.qualityOptionId}`
          : answer.kind === "numeric" ? answer.value : answer.values.join(",");
      setSelectedAnswer(selectedLabel);
      setAnswerStatus(response.correct ? "correct" : "wrong");

      if (response.attempt.status === "completed" || response.attempt.status === "failed") {
        void loadCatalog();
        startFeedbackTimer(() => setFlowStage("game_finished"), FEEDBACK_MS);
      } else if (response.correct) {
        startFeedbackTimer(() => goToQuestion(response.attempt.currentQuestionOrdinal), FEEDBACK_MS);
      } else {
        setWrongOptions((previous) => [...previous, selectedLabel]);
        startFeedbackTimer(() => {
          setSelectedAnswer(null);
          setAnswerStatus(null);
        }, FEEDBACK_MS);
      }
    } catch (error) {
      const uncertain = !(error instanceof ApiError) || error.status === 0 || error.status >= 500;
      if (error instanceof ApiError && isGameAttempt(error.currentAttempt)) {
        setAuthoritativeAttempt(error.currentAttempt);
        setScore(error.currentAttempt.score);
        setLives(error.currentAttempt.livesRemaining);
      }
      setAnswerError(error instanceof Error ? error.message : "We couldn't submit that answer.");
      setAnswerRetryAvailable(uncertain);
      if (!uncertain) pendingAnswerRef.current = null;
    } finally {
      setAnswerPending(false);
    }
  };

  const handleAnswerSubmit = (selectedOption: string) => {
    if (currentBackendQuestion) {
      const answerInput = currentBackendQuestion.answerInput;
      if (answerInput.kind === "choice") {
        const option = answerInput.options.find((item) => item.label === selectedOption || item.id === selectedOption);
        if (option) void handleBackendAnswer({ kind: "choice", optionId: option.id });
      } else if (answerInput.kind === "numeric") {
        void handleBackendAnswer({ kind: "numeric", value: selectedOption });
      } else if (answerInput.kind === "letters") {
        void handleBackendAnswer({ kind: "letters", values: selectedOption.split(",") });
      }
      return;
    }
    if (answerStatus !== null || !currentQuestion || savedAnswer || isReviewing || isPaused) return;

    const expectedAnswer = currentQuestion.correctOption || currentQuestion.answer;
    setSelectedAnswer(selectedOption);

    if (selectedOption === expectedAnswer) {
      setAnswerStatus("correct");
      setAnswers((prev) => ({ ...prev, [questionIndex]: { correct: selectedOption, wrong: wrongOptions } }));
      setWrongOptions([]);
      // Score is the share of questions answered right on the first try, rounded once so a
      // perfect run totals exactly 100 (rounding each answer's points left 30 questions at 90).
      // answers only holds answered questions, and this one isn't in it yet
      const firstTryCount =
        Object.values(answers).filter((answer) => answer.wrong.length === 0).length +
        (wrongOptions.length === 0 ? 1 : 0);
      setScore(questions.length > 0 ? Math.round((firstTryCount / questions.length) * 100) : 0);
      // questionIndex can't be stale here: any navigation cancels this timer first, and pausing blocks navigation
      startFeedbackTimer(() => {
        if (questionIndex >= (questions.length || 8)) {
          setFlowStage("game_finished");
        } else {
          goToQuestion(questionIndex + 1);
        }
      }, FEEDBACK_MS);
    } else {
      setAnswerStatus("wrong");
      setWrongOptions((prev) => [...prev, selectedOption]);
      // wrongOptions is still the old list here, so build this question's picks so far
      const wrongSoFar = [...wrongOptions, selectedOption];
      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      // Hide the popover on its own; nextLives because lives is still the old value here
      startFeedbackTimer(() => {
        setSelectedAnswer(null);
        setAnswerStatus(null);
        if (nextLives <= 0) {
          // Saved here rather than on the click: a saved answer enables Next, which would let the
          // player leave and cancel this game-over timer while the popover is still up
          setAnswers((prev) => ({ ...prev, [questionIndex]: { correct: null, wrong: wrongSoFar } }));
          setFlowStage("game_finished");
        }
      }, FEEDBACK_MS);
    }
  };

  // Review mode: the game screen with every question read-only, starting from the first
  const startReview = async () => {
    if (!authoritativeAttempt) return;
    setReviewLoading(true);
    setReviewError(null);
    try {
      const review = await gamesApi.getAttemptReview(authoritativeAttempt.id);
      setAttemptReview(review);
      setAuthoritativeAttempt(review.attempt);
      setScore(review.attempt.score);
      setLives(review.attempt.livesRemaining);
      setBackendQuestions(review.questions.map((question) => ({
        attemptQuestionId: question.attemptQuestionId,
        ordinal: question.ordinal,
        sourceDifficulty: question.sourceDifficulty,
        prompt: question.prompt,
        answerInput: question.answerInput,
        resolution: {
          status: question.resolutionStatus,
          submittedWrongAnswers: question.wrongAnswers,
        },
      })));
      goToQuestion(1);
      setFlowStage("reviewing");
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : "Review could not be loaded.");
    } finally {
      setReviewLoading(false);
    }
  };

  const backToResults = () => {
    goToQuestion(1);
    setFlowStage("game_finished");
  };

  const cancelAttemptConflict = () => {
    setConflictingAttempt(null);
    pendingCreateAttemptRef.current = null;
  };

  const replaceConflictingAttempt = () => {
    const pendingAttempt = pendingCreateAttemptRef.current;
    if (!pendingAttempt || !conflictingAttempt) return;

    setConflictingAttempt(null);
    void createAttemptForLevel({
      level: pendingAttempt.level,
      replaceActiveAttempt: {
        attemptId: conflictingAttempt.id,
        expectedStateVersion: conflictingAttempt.stateVersion,
      },
      idempotencyKey: createGamesIdempotencyKey(),
    });
  };

  const retryAttemptSetup = () => {
    if (attemptErrorOperation === "create") {
      const pendingAttempt = pendingCreateAttemptRef.current;
      if (pendingAttempt) void createAttemptForLevel(pendingAttempt);
      return;
    }

    if (attemptErrorOperation === "start") {
      setAttemptSetupError(null);
      setAttemptErrorOperation(null);
      setAttemptSetupStatus("ready");
    }
  };

  const cancelAttemptSetup = () => {
    setAttemptSetupError(null);
    setAttemptErrorOperation(null);
    setAttemptSetupStatus("idle");
    pendingCreateAttemptRef.current = null;
    startIdempotencyKeyRef.current = null;
    setAuthoritativeAttempt(null);
    setBackendQuestions([]);
    setIntroComplete(false);
    setFlowStage("levels");
  };

  // Exit Modal Actions
  const triggerExitGame = async () => {
    if (authoritativeAttempt?.status === "in_progress") {
      const response = await runLifecycleMutation("pause");
      if (!response) return;
      setOverlayInitiatedPause(true);
      setIsPaused(true);
    }
    setShowExitModal(true);
  };

  const confirmExitGame = async () => {
    if (authoritativeAttempt && ["ready", "in_progress", "paused"].includes(authoritativeAttempt.status)) {
      const response = await runLifecycleMutation("abandon");
      if (!response) return;
    }
    cancelFeedbackTimer();
    setShowExitModal(false);
    setIsPaused(false);
    setAppState("home");
    setFlowStage("dashboard");
    setIsExpanded(false);
    setAuthoritativeAttempt(null);
    setBackendQuestions([]);
    void loadCatalog();
  };

  const keepPlayingExit = async () => {
    setShowExitModal(false);
    if (overlayInitiatedPause) {
      const response = await runLifecycleMutation("continue");
      if (response) setIsPaused(false);
      setOverlayInitiatedPause(false);
    }
  };

  // Restart Modal Actions
  const triggerRestartGame = async () => {
    if (authoritativeAttempt?.status === "in_progress") {
      const response = await runLifecycleMutation("pause");
      if (!response) return;
      setOverlayInitiatedPause(true);
      setIsPaused(true);
    }
    setShowRestartModal(true);
  };

  // Start the same level over from question 1 (Restart mid-game and Play Again on the end screen)
  const restartGame = (questions: PublicGameQuestion[], attempt: GameAttempt) => {
    resultsSavedRef.current = false;
    setRestartCount((count) => count + 1);
    setBackendQuestions(questions);
    setAuthoritativeAttempt(attempt);
    setScore(attempt.score);
    setLives(attempt.livesRemaining);
    goToQuestion(1);
    setAnswers({});
    setIsPaused(false);
    setOverlayInitiatedPause(false);
    setFlowStage("active_game");
  };

  const confirmRestartGame = async () => {
    if (!authoritativeAttempt || lifecyclePending) return;
    setLifecyclePending(true);
    setLifecycleError(null);
    try {
      const response = await gamesApi.restartAttempt(
        authoritativeAttempt.id,
        authoritativeAttempt.stateVersion,
        { idempotencyKey: createGamesIdempotencyKey() },
      );
      if (!response.questions.length) throw new Error("Restart returned no questions.");
      setAuthoritativeAttempt(response.attempt);
      setScore(response.attempt.score);
      setLives(response.attempt.livesRemaining);
      restartGame(response.questions, response.attempt);
      setShowRestartModal(false);
    } catch (error) {
      setLifecycleError(error instanceof Error ? error.message : "The game could not be restarted.");
    } finally {
      setLifecyclePending(false);
    }
  };

  const keepPlayingRestart = async () => {
    setShowRestartModal(false);
    if (overlayInitiatedPause) {
      const response = await runLifecycleMutation("continue");
      if (response) setIsPaused(false);
      setOverlayInitiatedPause(false);
    }
  };

  // A fresh game of the same level, with a new set of questions (Restart keeps the current set)
  const playAgain = () => {
    if (!selectedLevel) return;
    setFlowStage("levels");
    void createAttemptForLevel({ level: selectedLevel, idempotencyKey: createGamesIdempotencyKey() });
  };

  const handleResetAccessibility = () => {
    setTextSizeStep(1);
    setIsColorActive(false);
    setIsLinksActive(false);
    setIsSpeechActive(false);
  };

  const formatNoteLabel = (note: string): string => {
    return note.replace("#", "♯").replace("b", "♭");
  };

  return (
    <div className={`games-home-wrapper ${isExpanded ? "is-fullscreen" : ""}`}>
      {/* DASHBOARD STAGE */}
      {flowStage === "dashboard" && (
        <div className="background-set">
          <img src={purpleSpotlightBeam} alt="Light Beam" className="spotlight-beam" />
          <div className="dashboard-header">
            <h1 className="page-title">Games</h1>
          </div>
          <GamesTabSwitcher activeTab={activeTab} onChange={setActiveTab} />
          {activeTab === "report" && (
            <Report onSelectGame={handleSelectGame} />
          )}
          {activeTab === "dashboard" && (
          <div className="whole-page-layout">
            <GameBreakIntro
              description="Test your skills with engaging games that challenge your memory and rhythm recognition while having some musical fun."
              prompt="Choose a game you want to play!"
            />
            <div className="right-content-section">
              {catalogStatus === "loading" && (
                <div className="games-catalog-state" role="status" aria-live="polite">
                  <p className="games-catalog-state-title">Loading your games...</p>
                  <p>Your level progress and scores will be ready in a moment.</p>
                </div>
              )}
              {catalogStatus === "error" && (
                <div className="games-catalog-state games-catalog-error" role="alert">
                  <p className="games-catalog-state-title">We couldn&apos;t load your games.</p>
                  <p>{catalogError}</p>
                  <button type="button" onClick={() => void loadCatalog()}>
                    Try Again
                  </button>
                </div>
              )}
              {catalogStatus === "ready" && availableGameCards.length === 0 && (
                <div className="games-catalog-state" role="status">
                  <p className="games-catalog-state-title">No games are available right now.</p>
                  <p>Please check again later.</p>
                </div>
              )}
              {catalogStatus === "ready" && availableGameCards.length > 0 && (
                <div className="buttonContainer">
                  {availableGameCards.map((game) => (
                    <GameCard
                      key={game.gameType}
                      icon={game.icon}
                      title={game.title}
                      tips={game.tips}
                      onClick={() => handleSelectGame(game.gameType, game.introTitle)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      )}

      {/* BANNER STAGE */}
      {flowStage === "banner" && (
        <div className="games-enter-stage">
          <img src={mainBanner} alt="Stage Banner" className="stage-banner-img" />
        </div>
      )}

      {/* LEVEL SELECTION STAGE */}
      {(flowStage === "welcome" || flowStage === "rockstar_msg" || flowStage === "levels") && (
        <div className="stage-view-wrapper">
          <img src={mainBanner} alt="Stage Banner" className="stage-banner-img" />
          <div className="enter-card-container">
            <h1 className="enter-game-title">
              Welcome to the <span className="highlight-game-name">{selectedGameTitle}</span>
            </h1>
            <div className="enter-card-content">
              {(flowStage === "rockstar_msg" || flowStage === "levels") && (
                <div className="mascot-speech-container">
                  <div className="speech-bubble-box">
                    <p className="speech-text">
                      Hey Superstars! Get ready for musical fun. Identify the note on the staff and move to the next level, with less than three mistakes. Learn note basics and become a pro!
                    </p>
                    <p className="speech-action">Choose the level you want to play!</p>
                  </div>
                  <img src={welcomeCat} alt="Piano Cat Mascot" className="welcome-cat-svg" />
                </div>
              )}
              {flowStage === "levels" && (
                <div className="difficulty-cards-container">
                  <LevelCard
                    level="easy"
                    record={easyRecord}
                    unlocked={isEasyUnlocked}
                    completed={isEasyCompleted}
                    onSelect={handleSelectLevel}
                  />
                  <LevelCard
                    level="medium"
                    record={mediumRecord}
                    unlocked={isMediumUnlocked}
                    completed={isMediumCompleted}
                    lockedHint="Complete Easy to unlock"
                    onSelect={handleSelectLevel}
                  />
                  <LevelCard
                    level="hard"
                    record={hardRecord}
                    unlocked={isHardUnlocked}
                    completed={isHardCompleted}
                    lockedHint="Complete Medium to unlock"
                    onSelect={handleSelectLevel}
                  />
                  {attemptSetupStatus === "creating" && (
                    <p className="attempt-setup-status" role="status" aria-live="polite">
                      Creating your game...
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LOADING SCREEN */}
      {flowStage === "loading_screen" && (
        <div className="stage-view-wrapper">
          <img src={mainBanner} alt="Stage Banner" className="stage-banner-img" />
          <div className="loading-card-container">
            <div className="loading-mascot-wrapper">
              <img src={yellowMascot} alt="Loading Mascot" className="loading-mascot-img" />
              <img src={mascotShadow} alt="" aria-hidden="true" className="loading-mascot-shadow" />
            </div>
            <h1 className="loading-heading">Get Ready for Awesomeness!</h1>
            <p className="loading-subtext">
              For each mission, you will be shown a music note.<br />
              Choose one correct answer from options given.
            </p>
            <p className="loading-status-text">Directing you to the game in a minute...</p>
            <div className="loading-progress-bar-track">
              <div className="loading-progress-bar-fill" />
            </div>
          </div>
        </div>
      )}

      {/* STAGE TRANSITIONS */}
      {flowStage === "stage_start_1" && (
        <div className="games-enter-stage">
          <img src={mainBanner} alt="Stage Banner" className="stage-banner-img" />
        </div>
      )}
      {flowStage === "stage_start_2" && (
        <div className="games-enter-stage">
          <img src={mainBanner} alt="Stage Banner" className="stage-banner-img" />
          <div className="music-stand-overlay">
            <img src={musicStand} alt="Music Stand" className="music-stand-img" />
          </div>
        </div>
      )}
      {flowStage === "stage_start_3" && (
        <div className="games-enter-stage">
          <img src={musicStandDeskview} alt="Music Stand Deskview" className="stage-banner-img" />
          {(attemptSetupStatus === "starting" || introComplete) && !attemptSetupError && (
            <p className="game-start-status" role="status" aria-live="polite">
              Starting your game...
            </p>
          )}
        </div>
      )}

      {/* ACTIVE GAMEPLAY STAGE (stays up when the game finishes, to show the result in the card) */}
      {(flowStage === "active_game" || flowStage === "game_finished" || isReviewing) && (
        <div className={`active-game-stage-wrapper ${isExpanded ? "fullscreen-mode" : ""}`}>
          {!isExpanded && (
            <img src={musicStandDeskview} alt="Deskview Background" className="deskview-bg-image" />
          )}
          <div className="deskview-overlay-content">
            <div className="game-screen-card">
              {flowStage === "game_finished" ? (
                // Game Over / Game Complete, shown in place of the game
                <div className="game-finished-content">
                  <img src={welcomeCat} alt="Cat Mascot" className="cat-finished-img" />
                  <div className="finished-details">
                    <h2 className="finished-title">{lives === 0 ? "Game Over!" : "Amazing!"}</h2>
                    <p className="finished-message">
                      {lives === 0
                        ? "You ran out of lives. Better luck next time!"
                        : "You have successfully finished this game."}
                    </p>
                    <p className="finished-score">
                      SCORE: <strong>{score}</strong>
                    </p>
                    {lives > 0 && <p className="finished-encouragement">Keep it up, Superstar!</p>}
                    <div className="finish-actions">
                      {lives > 0 && nextLevel && isNextLevelUnlocked && (
                        <button
                          type="button"
                          onClick={() => handleSelectLevel(nextLevel)}
                          className="finish-btn-lg"
                        >
                          Next Level <span aria-hidden="true">&rarr;</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={playAgain}
                        className={lives > 0 && nextLevel && isNextLevelUnlocked ? "finish-btn-sm" : "finish-btn-lg"}
                      >
                        {lives > 0 && nextLevel && isNextLevelUnlocked && (
                          <img src={playAgainIcon} className="finish-icon" alt="" />
                        )}
                        Play Again
                      </button>
                      <button
                        type="button"
                        onClick={startReview}
                        className="finish-btn-sm"
                      >
                        <img src={reviewIcon} className="finish-icon" alt="" />
                        Review
                      </button>
                      <button
                        type="button"
                        className="finish-btn-sm"
                        title="Coming Soon!"
                        disabled
                      >
                        <img src={lessonIcon} className="finish-icon" alt="" />
                        Lesson
                      </button>
                      <button
                        type="button"
                        onClick={confirmExitGame}
                        className="finish-btn-sm"
                      >
                        <img src={gamesIcon} className="finish-icon" alt="" />
                        Games
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Answer Callout Overlays (pinned to the card's bottom-left corner) */}
                  {lifecycleError && (
                    <div className="callout-overlay wrong-overlay" role="alert">
                      <div className="popover-card">
                        <p className="popover-title">Game state wasn&apos;t updated.</p>
                        <p className="popover-sub">{lifecycleError}</p>
                        <button type="button" onClick={() => setLifecycleError(null)}>Dismiss</button>
                      </div>
                    </div>
                  )}
                  {answerError && (
                    <div className="callout-overlay wrong-overlay" role="alert">
                      <div className="popover-card">
                        <p className="popover-title">Answer wasn&apos;t confirmed.</p>
                        <p className="popover-sub">{answerError}</p>
                        {answerRetryAvailable && pendingAnswerRef.current ? (
                          <button
                            type="button"
                            disabled={answerPending}
                            onClick={() => void handleBackendAnswer(pendingAnswerRef.current!.answer)}
                          >
                            {answerPending ? "Retrying..." : "Retry answer"}
                          </button>
                        ) : (
                          <button type="button" onClick={() => setAnswerError(null)}>Dismiss</button>
                        )}
                      </div>
                    </div>
                  )}
                  {answerStatus === "wrong" && (
                    <div className="callout-overlay wrong-overlay">
                      <div className="popover-card">
                        <p className="popover-title">Oops, that&apos;s not the right answer.</p>
                        <p className="popover-sub">Sorry, we need to take one of your lives.</p>
                      </div>
                      <img src={happyCat} alt="Cat Mascot" className="mascot-img-callout" />
                    </div>
                  )}
                  {answerStatus === "correct" && (
                    <div className="callout-overlay correct-overlay">
                      <div className="popover-card">
                        <p className="popover-title">Correct answer, good job!</p>
                      </div>
                      <img src={successCharacter} alt="Success Mascot" className="mascot-img-callout" />
                    </div>
                  )}

                  {/* Top Controls */}
                  <div className="game-top-bar">
                    <div className="volume-control">
                      <img src={volumeIcon} alt="Volume" className="volume-icon" />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="volume-slider-input"
                        // Tells the CSS how much of the track to fill
                        style={{ "--volume": `${volume}%` } as React.CSSProperties}
                      />
                    </div>
                    <div className="right-controls">
                      <button
                        className="icon-circle-btn accessibility-btn"
                        title={`Accessibility${IS_ACCESSIBILITY_ENABLED ? "" : " (coming soon)"}`}
                        onClick={() => setShowAccessibilityModal(true)}
                        disabled={!IS_ACCESSIBILITY_ENABLED}
                      >
                        <img src={accessibilityIcon} alt="Accessibility" />
                      </button>
                      {isExpanded ? (
                        <button className="pill-btn minimize-btn" onClick={() => setIsExpanded(false)}>
                          <img src={minimizeIcon} alt="" className="control-btn-icon" />
                          <span>Minimize</span>
                        </button>
                      ) : (
                        <button className="pill-btn expand-btn" onClick={() => setIsExpanded(true)}>
                          <img src={expandIcon} alt="" className="control-btn-icon" />
                          <span>Expand</span>
                        </button>
                      )}
                      <button className="pill-btn close-btn" onClick={triggerExitGame} title="Close">
                        <img src={redCloseIcon} alt="" className="control-btn-icon" />
                        <span>Close</span>
                      </button>
                    </div>
                  </div>

                  {/* Game Body */}
                  <div className="game-screen-body">
                    <div className="game-screen-left">
                      {/* Lets the letters in ReadingOptions be dropped on the sentence's blanks; the id keeps its generated ids stable between server and browser */}
                      <DndContext
                        id="reading-letters"
                        collisionDetection={dropOnBlankUnderPointer}
                        onDragEnd={handleLetterDrop}
                      >
                        {/* Dynamic SVG / Staff Question Display */}
                        {currentQuestion?.questionImage && readingSvgMarkup ? (
                          // Our own SVG from svg-image-server, so it's safe to insert as markup
                          <div
                            className={`question-image-container ${selectedGameKey} ${currentQuestion.level ?? selectedLevel}`}
                            role="img"
                            aria-label="Treble staff with a note for each missing letter"
                            dangerouslySetInnerHTML={readingSvgMarkup}
                          />
                        ) : currentQuestion?.questionImage ? (
                          <div className={`question-image-container ${selectedGameKey} ${currentQuestion.level ?? selectedLevel}`}>
                            <img
                              key={currentQuestion.questionImage}
                              src={currentQuestion.questionImage}
                              alt="Question SVG"
                              className="question-svg-image"
                            />
                          </div>
                        ) : (
                          <div className="music-staff-container">
                            <div className="treble-clef-wrapper">
                              <img src={trebleClefIcon} alt="Treble Clef" />
                            </div>
                            <div className="staff-lines">
                              <span className="line" />
                              <span className="line" />
                              <span className="line" />
                              <span className="line" />
                              <span className="line" />
                            </div>
                            {currentQuestion?.notePosition && (
                              <div className={`note-marker position-${currentQuestion.notePosition}`}>
                                <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
                                  <ellipse cx="12" cy="9" rx="10" ry="7" fill="#2B1236" transform="rotate(-15 12 9)" />
                                  <ellipse cx="12" cy="9" rx="5" ry="3" fill="#FFFFFF" transform="rotate(-35 12 9)" />
                                </svg>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Music is Reading: the sentence with a blank for each note on the staff */}
                        {selectedGameKey === "reading" && currentQuestion?.sentence && (
                          <p className="reading-sentence">
                            {currentQuestion.sentence.split("_").map((part, index, parts) => (
                              <React.Fragment key={index}>
                                {part}
                                {index < parts.length - 1 && (
                                  <Droppable
                                    id={`blank-${index}`}
                                    className={`reading-blank${
                                      readingShowsCorrect ? " correct" : isBlankWrong(index) ? " wrong" : ""
                                    }`}
                                    data-blank={index}
                                  >
                                    {readingLetters[index] ? (
                                      <button
                                        type="button"
                                        className="reading-blank-letter"
                                        onClick={() => removeBlankLetter(index)}
                                        disabled={optionsLocked}
                                        title={optionsLocked ? undefined : "Remove this letter"}
                                      >
                                        {readingLetters[index]}
                                        <span className="sr-only">, remove</span>
                                      </button>
                                    ) : (
                                      <>
                                        {/* a space keeps the blank's text baseline, so the underline doesn't move once a letter lands */}
                                        <span aria-hidden="true">{" "}</span>
                                        <span className="sr-only">blank</span>
                                      </>
                                    )}
                                  </Droppable>
                                )}
                              </React.Fragment>
                            ))}
                          </p>
                        )}

                        <p className={`question-prompt ${selectedGameKey} ${selectedLevel}`}>
                          {currentQuestion?.title || currentQuestion?.questionText || "What is shown?"}
                        </p>

                        {/* Options Matrix */}
                        <div className="keyboard-matrix-wrapper">
                          {
                            /*
                              Use each game's Options components if present,
                              else use JSON Multiple Choice Options if present,
                              else fallback to full keyboard
                            */
                          }
                          {currentBackendQuestion ? (
                            <BackendGameOptions
                              key={currentBackendQuestion.attemptQuestionId}
                              gameType={selectedGameKey}
                              answerInput={currentBackendQuestion.answerInput}
                              wrongAnswers={currentBackendQuestion.resolution.submittedWrongAnswers}
                              correctAnswer={currentReviewedQuestion?.correctAnswer ?? null}
                              locked={optionsLocked}
                              readingAnswer={readingAnswer}
                              readingHasLetters={Object.keys(blankLetters).length > 0}
                              onClearReading={() => setBlankLetters({})}
                              onAnswer={(answer) => void handleBackendAnswer(answer)}
                            />
                          ) : selectedGameKey === "math" ? (
                            <MathOptions
                              key={`${restartCount}-${questionIndex}`}
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                            />
                          ) : selectedGameKey === "note" ? (
                            <NoteOptions
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                              level={selectedLevel ?? "easy"}
                            />
                          ) : selectedGameKey === "chord" ? (
                            <ChordOptions
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                              level={selectedLevel ?? "easy"}
                            />
                          ) : selectedGameKey === "key" ? (
                            <KeyOptions
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                            />
                          ) : selectedGameKey === "major-minor" ? (
                            <MajorMinorOptions
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                            />
                          ) : selectedGameKey === "ledger" ? (
                            <LedgerOptions
                              handleOptionClick={handleAnswerSubmit}
                              level={selectedLevel ?? "easy"}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                            />
                          ) : selectedGameKey === "scale" ? (
                            <ScaleOptions
                              key={`${restartCount}-${questionIndex}`}
                              handleOptionClick={handleAnswerSubmit}
                              level={selectedLevel ?? "easy"}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                            />
                          ) : selectedGameKey === "interval" ? (
                            <IntervalOptions
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                            />
                          ) : selectedGameKey === "reading" ? (
                            <ReadingOptions
                              key={`${restartCount}-${questionIndex}`}
                              handleOptionClick={handleAnswerSubmit}
                              wrongOptions={savedAnswer?.wrong ?? wrongOptions}
                              correctOption={savedAnswer?.correct ?? reviewCorrectAnswer ?? (answerStatus === "correct" ? selectedAnswer : null)}
                              locked={optionsLocked}
                              answer={readingAnswer}
                              hasLetters={Object.keys(blankLetters).length > 0}
                              onClear={() => setBlankLetters({})}
                            />
                          ) : currentQuestion?.options && currentQuestion.options.length > 0 ? (
                            <div
                              className="options-grid"
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(2, 1fr)",
                                gap: "10px",
                                width: "100%",
                              }}
                            >
                              {currentQuestion.options.map((option) => {
                                const isSelected = selectedAnswer === option;
                                let btnClass = "grid-note-btn";
                                if (isSelected) {
                                  btnClass += answerStatus === "correct" ? " correct" : " wrong";
                                }
                                return (
                                  <button
                                    key={option}
                                    className={btnClass}
                                    onClick={() => handleAnswerSubmit(option)}
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="keyboard-grid">
                              {FULL_NOTE_ROWS.map((row) =>
                                row.map((note) => {
                                  const isSelected = selectedAnswer === note;
                                  let btnClass = "grid-note-btn";
                                  if (isSelected) {
                                    btnClass += answerStatus === "correct" ? " correct" : " wrong";
                                  }
                                  return (
                                    <button
                                      key={note}
                                      className={btnClass}
                                      onClick={() => handleAnswerSubmit(note)}
                                    >
                                      {formatNoteLabel(note)}
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      </DndContext>
                    </div>

                    {/* Right Side Controls & Stats Panel */}
                    <div className="game-screen-right">
                      <div className="stats-group">
                        {/* TIMER Section */}
                        <div className="game-stat timer-block">
                          <span className="stat-label">Timer</span>
                          <img src={timerIcon} alt="Timer" className="stat-icon" />
                          <span className="stat-value">{formatTime(displayTimerSeconds)}</span>
                        </div>
                        {/* SCORE Section */}
                        <div className="game-stat score-block">
                          <span className="stat-label">Score</span>
                          <img src={scoreIcon} alt="Score" className="stat-icon" />
                          <span className="stat-value">{score}/100</span>
                        </div>
                        {/* LIVES Section */}
                        <div className="game-stat lives-block">
                          <span className="stat-label">
                            Lives
                            <span className="life-count">({lives}/3)</span>
                          </span>
                          <div className="lives-quaver-bar">
                            {[0, 1, 2].map((index) => {
                              const isActive = index < lives;
                              return (
                                <img
                                  key={index}
                                  src={isActive ? lifeIcon : missingLifeIcon}
                                  alt={isActive ? "Life Icon" : "Missing Life Icon"}
                                  className={`life-icon ${isActive ? "active" : "lost"}`}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* PAUSE / RESTART Controls */}
                      {isReviewing ? (
                        <div className="game-action-buttons">
                          <button className="review-back-btn" onClick={backToResults}>
                            Back to Results
                          </button>
                        </div>
                      ) : (
                        <div className="game-action-buttons">
                          <button className="action-circle-btn" onClick={() => void togglePause()} disabled={lifecyclePending}>
                            <img
                              src={isPaused ? resumeIcon : pauseIcon}
                              alt={isPaused ? "Resume" : "Pause"}
                              className="action-icon"
                            />
                            <span className="action-label">{isPaused ? "Resume" : "Pause"}</span>
                          </button>
                          <button className="action-circle-btn" onClick={triggerRestartGame}>
                            <img src={restartIcon} alt="Restart" className="action-icon" />
                            <span className="action-label">Restart</span>
                          </button>
                        </div>
                      )}

                      {/* Footer Pagination Navigation */}
                      <div className="question-pagination">
                        {/* Prev: when there's a wrong pick, disable until the right pick has been chosen. This also
                            covers the Wrong popover, so its game-over timer can't be cancelled at 0 lives. */}
                        <button
                          className="nav-arrow"
                          onClick={() => goToQuestion(Math.max(1, questionIndex - 1))}
                          disabled={questionIndex <= 1 || wrongOptions.length > 0 || isPaused}
                        >
                          <img src={prevIcon} alt="Previous Page" className="nav-icon prev" />
                        </button>
                        <span className="page-text">
                          {questionIndex} of {totalQuestionCount}
                        </span>
                        {/* Next: only enabled once this question has been answered, or in Review mode */}
                        <button
                          className="nav-arrow"
                          onClick={() => goToQuestion(Math.min(totalQuestionCount, questionIndex + 1))}
                          disabled={questionIndex >= totalQuestionCount || (!isReviewing && !savedAnswer) || isPaused}
                        >
                          <img src={nextIcon} alt="Next Page" className="nav-icon next" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACCESSIBILITY MODAL */}
      {showAccessibilityModal && (
        <div className="accessibility-modal-backdrop">
          <div className="accessibility-modal-card">
            <div className="accessibility-modal-header">
              <h2 className="accessibility-title">Accessibility Menu (Ctrl+U)</h2>
              <button
                className="close-accessibility-btn"
                onClick={() => setShowAccessibilityModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="accessibility-modal-body">
              <div className="accessibility-options-grid">
                <div
                  className="access-option-card"
                  onClick={() => setTextSizeStep((prev) => (prev % 3) + 1)}
                >
                  <img src={fontSizeImg} alt="Text Size" className="option-icon" />
                  <span className="option-label">Text Size</span>
                  <div className="step-bars-container">
                    <span className={`step-bar ${textSizeStep >= 1 ? "filled" : ""}`} />
                    <span className={`step-bar ${textSizeStep >= 2 ? "filled" : ""}`} />
                    <span className={`step-bar ${textSizeStep >= 3 ? "filled" : ""}`} />
                  </div>
                </div>
                <div
                  className={`access-option-card ${isColorActive ? "active" : ""}`}
                  onClick={() => setIsColorActive((prev) => !prev)}
                >
                  <img src={colorImg} alt="Color" className="option-icon" />
                  <span className="option-label">Color</span>
                </div>
                <div
                  className={`access-option-card ${isLinksActive ? "active" : ""}`}
                  onClick={() => setIsLinksActive((prev) => !prev)}
                >
                  <img src={linksImg} alt="Highlight Links" className="option-icon" />
                  <span className="option-label">Highlight Links</span>
                </div>
                <div
                  className={`access-option-card ${isSpeechActive ? "active" : ""}`}
                  onClick={() => setIsSpeechActive((prev) => !prev)}
                >
                  <img src={speechImg} alt="Text to Speech" className="option-icon" />
                  <span className="option-label">Text to Speech</span>
                </div>
              </div>
              <div className="accessibility-footer">
                <button className="reset-changes-btn" onClick={handleResetAccessibility}>
                  Reset All Changes
                </button>
                <p className="profile-note">*Save your accessibility preferences in your profile</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EXISTING ATTEMPT CONFLICT */}
      {conflictingAttempt && (
        <div className="confirmation-modal-backdrop">
          <div className="confirmation-modal-card" role="dialog" aria-modal="true" aria-labelledby="attempt-conflict-title">
            <button className="close-x-btn" onClick={cancelAttemptConflict} aria-label="Cancel starting a new game">
              ✕
            </button>
            <div className="modal-content">
              <img src={cryingCat} alt="Crying Cat Mascot" className="crying-cat-img" />
              <h2 className="modal-title" id="attempt-conflict-title">You already have a game in progress.</h2>
              <p className="modal-desc">
                Starting this game will replace your unfinished {conflictingAttempt.level} game.
              </p>
              <div className="modal-actions">
                <button className="outline-action-btn" onClick={cancelAttemptConflict}>
                  Cancel
                </button>
                <button className="primary-action-btn" onClick={replaceConflictingAttempt}>
                  Start Over
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / START ERROR */}
      {attemptSetupError && (
        <div className="confirmation-modal-backdrop">
          <div className="confirmation-modal-card" role="dialog" aria-modal="true" aria-labelledby="attempt-error-title">
            <button className="close-x-btn" onClick={cancelAttemptSetup} aria-label="Close game start error">
              ✕
            </button>
            <div className="modal-content">
              <img src={cryingCat} alt="Crying Cat Mascot" className="crying-cat-img" />
              <h2 className="modal-title" id="attempt-error-title">We couldn&apos;t start your game.</h2>
              <p className="modal-desc">{attemptSetupError}</p>
              <div className="modal-actions">
                <button className="outline-action-btn" onClick={cancelAttemptSetup}>
                  Cancel
                </button>
                <button className="primary-action-btn" onClick={retryAttemptSetup}>
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESTART CONFIRMATION MODAL */}
      {showRestartModal && (
        <div className="confirmation-modal-backdrop">
          <div className="confirmation-modal-card">
            <button className="close-x-btn" onClick={keepPlayingRestart}>
              ✕
            </button>
            <div className="modal-content">
              <img src={cryingCat} alt="Crying Cat Mascot" className="crying-cat-img" />
              <h2 className="modal-title">Are you sure you want to restart the game?</h2>
              <p className="modal-desc">
                Restarting the game before you finish will reset all your progress.
              </p>
              <div className="modal-actions">
                <button className="outline-action-btn" onClick={confirmRestartGame}>
                  Restart the Game
                </button>
                <button className="primary-action-btn" onClick={keepPlayingRestart}>
                  Keep Playing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLOSE / EXIT CONFIRMATION MODAL */}
      {showExitModal && (
        <div className="confirmation-modal-backdrop">
          <div className="confirmation-modal-card">
            <button className="close-x-btn" onClick={keepPlayingExit}>
              ✕
            </button>
            <div className="modal-content">
              <img src={cryingCat} alt="Crying Cat Mascot" className="crying-cat-img" />
              <h2 className="modal-title">Are you sure you want to exit?</h2>
              <p className="modal-desc">
                Exiting the game before you finish will reset all your progress.
              </p>
              <div className="modal-actions">
                <button className="outline-action-btn" onClick={confirmExitGame}>
                  Exit the Game
                </button>
                <button className="primary-action-btn" onClick={keepPlayingExit}>
                  Keep Playing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
