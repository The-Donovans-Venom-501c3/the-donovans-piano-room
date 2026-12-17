import Image from "next/image";

export default function MazeGameIntro({
  onPlay,
}: {
  onPlay: () => void;
}) {
  return (
    <>
      <div className="maze-intro">
        <Image
          src="/games/playroom/maze-game/Intro.svg"
          alt=""
          width={453}
          height={311}
          priority
          className="maze-intro__art"
        />
        <button
          type="button"
          aria-label="Play Maze Game"
          className="maze-intro__play"
          onClick={onPlay}
        />
      </div>

      <Image
        src="/games/playroom/maze-game/IntroAllegro.svg"
        alt=""
        width={216}
        height={165}
        className="maze-intro__allegro"
      />
      <Image
        src="/games/playroom/maze-game/IntroCrescendo.svg"
        alt=""
        width={278}
        height={160}
        className="maze-intro__crescendo"
      />
    </>
  );
}
