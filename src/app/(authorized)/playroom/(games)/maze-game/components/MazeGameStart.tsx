import Image from "next/image";

export default function MazeGameStart() {
  return (
    <div className="relative h-full w-full">
      <h1 className="sr-only">Maze Game</h1>

      <Image
        src="/games/playroom/mazeGameBg.svg"
        alt=""
        fill
        priority
        className="object-cover object-bottom"
      />

      <div className="absolute left-1/2 top-[18%] w-[57%] -translate-x-1/2">
        <Image
          src="/games/playroom/mazeGameIntro.svg"
          alt=""
          width={453}
          height={311}
          priority
          className="h-auto w-full"
        />
        <button
          type="button"
          aria-label="Play Maze Game"
          className="absolute left-1/2 top-[79.3%] aspect-square w-[23.5%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors hover:bg-white/20 active:-translate-x-1/2 active:-translate-y-1/2 active:bg-white/20 active:shadow-none focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#6F219E] motion-reduce:transition-none"
        >
          {/* TODO: start the maze */}
        </button>
      </div>

      <Image
        src="/games/playroom/mazeGameIntroAllegro.svg"
        alt=""
        width={216}
        height={165}
        className="pointer-events-none absolute bottom-[15%] left-0 h-auto w-[27%]"
      />
      <Image
        src="/games/playroom/mazeGameIntroCrescendo.svg"
        alt=""
        width={278}
        height={160}
        className="pointer-events-none absolute bottom-[13.5%] left-[54%] h-auto w-[37.7%]"
      />
    </div>
  );
}
