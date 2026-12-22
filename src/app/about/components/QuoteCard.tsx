import Image from "next/image";
import React from "react";
import { twMerge } from "tailwind-merge";

export default function QuoteCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure
      className={twMerge(
        "flex items-center gap-[24px] rounded-[12px] bg-white px-[24px] py-[24px] border-2 border-[#E2812733] shadow-[0_4px_4px_0_#F1AC6A66] mx-[12px]",
        className,
      )}
    >
      <Image
        src="/about/our-mission/CharacterAllegroSinging.svg"
        width={115}
        height={68}
        alt=""
        className="shrink-0"
      />
      <div className="flex flex-col gap-[24px]">
        <blockquote className="font-roboto text-[22px] text-primary-black">
          {children}
        </blockquote>
        <figcaption className="font-roboto text-[22px] text-primary-purple">
          — The Donovan, CEO &amp; Founder
        </figcaption>
      </div>
    </figure>
  );
}