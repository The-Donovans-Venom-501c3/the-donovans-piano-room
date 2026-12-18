import type { Metadata } from "next";
import MazeGame from "./components/MazeGame";

export const metadata: Metadata = {
  title: "Maze Game | The Donovan's Piano Room",
};

export default function MazeGamePage() {
  return <MazeGame />;
}
