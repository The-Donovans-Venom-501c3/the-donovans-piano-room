import Image from "next/image";

export default function GameBreakIntro({
  description,
  prompt,
  promptId,
}: {
  description: string;
  prompt: string;
  promptId?: string;
}) {
  return (
    <div className="flex w-[340px] shrink-0 flex-col items-start">
      <div className="mb-[4.8rem] flex w-full">
        <Image
          src="/games/yellowGuy.svg"
          alt=""
          width={315}
          height={235}
          className="h-auto w-[228px] object-contain"
        />
      </div>
      <h2 className="mb-[1.6rem] max-w-[7em] font-montserrat text-[3.8rem] font-semibold leading-[1.211] text-[#59371D]">
        Let&apos;s take a game break!
      </h2>
      <p className="mb-[20px] font-roboto text-[1.6rem] leading-[1.5] text-[#3F3B3C]">
        {description}
      </p>
      <p
        id={promptId}
        className="font-roboto text-[1.6rem] font-bold leading-[1.5] text-[#3F3B3C]"
      >
        {prompt}
      </p>
    </div>
  );
}
