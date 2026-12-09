export type MazeCharacter = "crescendo" | "melody" | "allegro";

export const mazeCharacters: {
  id: MazeCharacter;
  name: string;
  src: string;
  width: number;
  height: number;
  tileClassName: string;
  bubbleClassName: string;
  catchphrase: string;
  // The character artwork with the closed eyes
  vibingSrc: string;
  vibingWidth: number;
  vibingHeight: number;
  vibingClassName: string;
}[] = [
  {
    id: "crescendo",
    name: "Crescendo the Cat",
    src: "/games/playroom/maze-game/CharacterCrescendoGrinning.svg",
    width: 140,
    height: 150,
    tileClassName: "hover:bg-[#CDF2FF] focus-visible:bg-[#CDF2FF] active:bg-[#CDF2FF]",
    bubbleClassName: "-ml-[1vh]",
    catchphrase: "Come on and follow me! We got this!",
    vibingSrc: "/games/playroom/maze-game/CharacterCrescendoVibing.svg",
    vibingWidth: 139,
    vibingHeight: 146,
    vibingClassName: "w-[25vh]",
  },
  {
    id: "melody",
    name: "Melody Metronome",
    src: "/games/playroom/maze-game/CharacterMelodyGrinning.svg",
    width: 120,
    height: 150,
    tileClassName: "hover:bg-[#EEE2FE] focus-visible:bg-[#EEE2FE] active:bg-[#EEE2FE]",
    bubbleClassName: "-ml-[6vh]",
    catchphrase: "Nice and steady, we’ll get there together!",
    vibingSrc: "/games/playroom/maze-game/CharacterMelodyVibing.svg",
    vibingWidth: 139,
    vibingHeight: 157,
    vibingClassName: "w-[25vh]",
  },
  {
    id: "allegro",
    name: "Allegro the Whole Note",
    src: "/games/playroom/maze-game/CharacterAllegroGrinning.svg",
    width: 200,
    height: 141,
    tileClassName: "hover:bg-[#DBFFDA] focus-visible:bg-[#DBFFDA] active:bg-[#DBFFDA]",
    bubbleClassName: "-ml-[4vh]",
    catchphrase: "Let’s go! I’m gonna help you all the way!",
    vibingSrc: "/games/playroom/maze-game/CharacterAllegroVibing.svg",
    vibingWidth: 164,
    vibingHeight: 128,
    vibingClassName: "w-[29.5vh]",
  },
];
