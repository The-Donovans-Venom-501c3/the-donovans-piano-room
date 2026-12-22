import Image from "next/image";
import React from "react";
import QuoteCard from "@/app/about/components/QuoteCard";

export default function MeetTheDonovanContent() {
  return (
    <div className="flex flex-col gap-[20px] mb-[34px]">
      <div className="flex items-start justify-between gap-[77px] px-[20px] pt-[30px]">
        <div className="flex flex-col gap-[24px]">
          <h2 className="font-montserrat text-6xl font-semibold text-primary-brown 3xl:text-7xl 4xl:text-8xl">
            The musician behind it all
          </h2>
          <p className="font-roboto text-[22px] font-medium text-primary-gray">
            The Donovan grew up in New York, in a time and place that expected him to become just another statistic. Music found him first, and it changed everything.
          </p>
          <p className="font-roboto text-[16px] leading-[1.7] text-primary-gray">
            As a little kid, he hit the demo button on a keyboard and heard the most beautiful sound of his life. He had no idea what it was. He only knew that whoever could play something that beautiful had to be special, and he wanted to be special too. Years later, he found out the piece was Chopin’s Fantasie-Impromptu. The first time he played it himself, he cried. The thing that once felt impossible was now his.
          </p>
          <p className="font-roboto text-[16px] leading-[1.7] text-primary-gray">
            Today he is a composer and teacher whose music has reached stages and screens across the country. He built the Piano Room so the next kid would not have to wait for a chance to start.
          </p>
        </div>
        <Image
          src="/about/meet-the-donovan/TheDonovan.png"
          width={423}
          height={434}
          alt="The Donovan smiling, with his hands framing his face"
          className="shrink-0 rounded-[12px]"
        />
      </div>

      <QuoteCard className="mx-[20px]">
        I am bound by no chains. Anything I want, anything I dream, anything I can think of, it’s so real.
      </QuoteCard>
    </div>
  );
}
