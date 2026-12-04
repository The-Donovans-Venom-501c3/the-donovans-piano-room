import type { Metadata } from "next";
import MazeGameStart from "./components/MazeGameStart";

export const metadata: Metadata = {
  title: "Maze Game | The Donovan's Piano Room",
};

export default function MazeGamePage() {
  return <MazeGameStart />;
}
