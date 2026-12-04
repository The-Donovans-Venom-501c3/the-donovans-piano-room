"use client";

import { useId } from "react";
import Image from "next/image";

export interface GameCardProps {
  icon: string;
  title: string;
  tips: string;
  onClick?: () => void;
}

export default function GameCard({
  icon,
  title,
  tips,
  onClick,
}: GameCardProps) {
  const tipsId = useId();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-describedby={tipsId}
      className="group min-h-[88px] w-full cursor-pointer rounded-[12px] border-2 border-[#DDB5FD] bg-white p-[20px] text-left shadow-[0_5px_0_0_#DDB5FD] transition-[transform,box-shadow,background-color,border-color] duration-150 ease-in-out hover:border-[#6F219E] hover:bg-[#DDB5FD] hover:shadow-[0_5px_0_0_#6F219E] focus-visible:border-[#6F219E] focus-visible:bg-[#DDB5FD] focus-visible:shadow-[0_5px_0_0_#6F219E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F219E] active:translate-y-[6px] active:border-[#6F219E] active:bg-[#DDB5FD] active:shadow-[0_1px_0_0_#6F219E] motion-reduce:transition-none"
    >
      <div className="flex h-full w-full items-center gap-[18px]">
        <div className="flex h-[58px] w-[58px] min-w-[58px] shrink-0 items-center justify-center rounded-[14px] bg-[#f8f1fb] p-[6px]">
          <Image
            src={icon}
            alt=""
            width={46}
            height={46}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-start justify-center">
          <span className="mb-[4px] w-full font-roboto text-[20px] font-semibold leading-[1.4] text-[#1C1A1A]">
            {title}
          </span>
          <span
            id={tipsId}
            className="w-full font-roboto text-[16px] leading-[1.5] text-[#3F3B3C]"
          >
            {tips}
          </span>
        </div>

        <Image
          src="/games/gameDashboardArrow.svg"
          alt=""
          width={32}
          height={32}
          className="invisible group-hover:visible group-focus-visible:visible"
        />
      </div>
    </button>
  );
}
