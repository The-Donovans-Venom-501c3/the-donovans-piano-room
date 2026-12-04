export type MazeCharacter = "crescendo" | "melody" | "allegro";

export const mazeCharacters: {
  id: MazeCharacter;
  name: string;
  src: string;
  width: number;
  tileClassName: string;
  bubbleClassName: string;
  catchphrase: string;
}[] = [
  {
    id: "crescendo",
    name: "Crescendo the Cat",
    src: "/games/playroom/characterCrescendo.svg",
    width: 145,
    tileClassName: "hover:bg-[#CDF2FF] focus-visible:bg-[#CDF2FF] active:bg-[#CDF2FF]",
    bubbleClassName: "-ml-[1vh]",
    catchphrase: "Come on and follow me! We got this!",
  },
  {
    id: "melody",
    name: "Melody Metronome",
    src: "/games/playroom/characterMelody.svg",
    width: 145,
    tileClassName: "hover:bg-[#EEE2FE] focus-visible:bg-[#EEE2FE] active:bg-[#EEE2FE]",
    bubbleClassName: "-ml-[6vh]",
    catchphrase: "Nice and steady, we’ll get there together!",
  },
  {
    id: "allegro",
    name: "Allegro the Whole Note",
    src: "/games/playroom/characterAllegro.svg",
    width: 200,
    tileClassName: "hover:bg-[#DBFFDA] focus-visible:bg-[#DBFFDA] active:bg-[#DBFFDA]",
    bubbleClassName: "-ml-[4vh]",
    catchphrase: "Let’s go! I’m gonna help you all the way!",
  },
];
