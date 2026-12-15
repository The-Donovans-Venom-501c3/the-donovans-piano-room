export type MazeCharacter = "crescendo" | "melody" | "allegro";

export const mazeCharacters: {
  id: MazeCharacter;
  name: string;
  src: string;
  width: number;
  height: number;
  catchphrase: string;
  // The character artwork with the closed eyes
  vibingSrc: string;
  vibingWidth: number;
  vibingHeight: number;
}[] = [
  {
    id: "crescendo",
    name: "Crescendo the Cat",
    src: "/games/playroom/maze-game/CharacterCrescendoGrinning.svg",
    width: 140,
    height: 150,
    catchphrase: "Come on and follow me! We got this!",
    vibingSrc: "/games/playroom/maze-game/CharacterCrescendoVibing.svg",
    vibingWidth: 139,
    vibingHeight: 146,
  },
  {
    id: "melody",
    name: "Melody Metronome",
    src: "/games/playroom/maze-game/CharacterMelodySmiling.svg",
    width: 120,
    height: 150,
    catchphrase: "Nice and steady, we’ll get there together!",
    vibingSrc: "/games/playroom/maze-game/CharacterMelodyVibing.svg",
    vibingWidth: 139,
    vibingHeight: 157,
  },
  {
    id: "allegro",
    name: "Allegro the Whole Note",
    src: "/games/playroom/maze-game/CharacterAllegroGrinning.svg",
    width: 200,
    height: 141,
    catchphrase: "Let’s go! I’m gonna help you all the way!",
    vibingSrc: "/games/playroom/maze-game/CharacterAllegroVibing.svg",
    vibingWidth: 164,
    vibingHeight: 128,
  },
];
