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
  // The character artwork smiling, shown as it moves through the maze
  smilingSrc: string;
  smilingWidth: number;
  smilingHeight: number;
  // The character artwork winking, shown once it has the whole note
  winkingSrc: string;
  winkingWidth: number;
  winkingHeight: number;
  // The character artwork crying, shown at the quarter note (the wrong note).
  // Only Crescendo has one so far; the others keep smiling.
  cryingSrc?: string;
  cryingWidth?: number;
  cryingHeight?: number;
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
    smilingSrc: "/games/playroom/maze-game/CharacterCrescendoSmiling.svg",
    smilingWidth: 32,
    smilingHeight: 34,
    winkingSrc: "/games/playroom/maze-game/CharacterCrescendoWinking.svg",
    winkingWidth: 32,
    winkingHeight: 34,
    cryingSrc: "/games/playroom/maze-game/CharacterCrescendoCrying.svg",
    cryingWidth: 242,
    cryingHeight: 230,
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
    smilingSrc: "/games/playroom/maze-game/CharacterMelodySmiling.svg",
    smilingWidth: 120,
    smilingHeight: 150,
    winkingSrc: "/games/playroom/maze-game/CharacterMelodyWinking.svg",
    winkingWidth: 302,
    winkingHeight: 379,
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
    smilingSrc: "/games/playroom/maze-game/CharacterAllegroSmiling.svg",
    smilingWidth: 311,
    smilingHeight: 220,
    winkingSrc: "/games/playroom/maze-game/CharacterAllegroWinking.svg",
    winkingWidth: 304,
    winkingHeight: 215,
  },
];
