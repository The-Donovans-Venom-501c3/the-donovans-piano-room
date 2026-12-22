import Image from "next/image";
import React from "react";
import HeroBox from "@/app/about/components/HeroBox";

const cards = [
  {
    image: "/about/scholarship-and-access/WhatYouGet.svg",
    title: "What you get",
    text: <>Video lessons, guided books, games, and materials - everything at no cost.</>,
  },
  {
    image: "/about/scholarship-and-access/WhoCanGetIt.svg",
    title: "Who can get it",
    text: (
      <>
        Qualifying youth (21 &amp; under) or seniors (60 &amp; up) based on household
        income. Check the <strong>Federal Poverty Level guidelines</strong> to see if you
        qualify.
      </>
    ),
  },
  {
    image: "/about/scholarship-and-access/DontQualify.svg",
    title: "Don’t qualify?",
    text: <>Contact us. Music should be accessible to everyone, and we may have other options for you.</>,
  },
  {
    image: "/about/scholarship-and-access/HowToApply.svg",
    title: "How to apply",
    text: <>Fill out a short intake form. It only takes a few minutes.</>,
    showApply: true,
  },
];

const APPLY_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSczYBC5tnRZcjjTBN4J4BXEDxO-8NuM1ZuNlfR4z9heXk3T6w/viewform";

function ApplyLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={APPLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`rounded-full bg-primary-purple py-[12px] text-center font-roboto text-[16px] font-bold text-white ${className}`}
    >
      Apply now
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function ScholarshipAndAccessContent() {
  return (
    <div className="flex flex-col gap-[20px] mb-[20px]">
      <HeroBox
        title="Free piano lessons through our scholarship"
        imageSrc="/about/scholarship-and-access/MusicStaff.svg"
        imageWidth={463}
        imageHeight={96}
        imageClassName="self-center"
        wideTitle
      >
        <p className="font-roboto text-[22px] text-primary-gray">
          A full year of lessons and materials is valued at $239, free for those who qualify.
        </p>
        <ApplyLink className="self-start px-[48px]" />
      </HeroBox>

      <ul
        role="list"
        className="grid grid-cols-1 gap-[20px] mx-[20px] tablet:grid-cols-2 laptop:grid-cols-4"
      >
        {cards.map((card) => (
          <li
            key={card.title}
            className="flex flex-col gap-[15px] rounded-[12px] border-[3px] border-primary-purple/40 px-[10px] pt-[10px] pb-[20px] shadow-[0_4px_4px_0_#DDB5FD]"
          >
            <Image
              src={card.image}
              width={234}
              height={122}
              alt=""
              className="h-auto w-full"
            />
            <h3 className="font-roboto text-[24px] text-primary-purple">
              {card.title}
            </h3>
            <p className="font-roboto text-[16px] leading-[1.6] text-primary-black">
              {card.text}
            </p>
            {card.showApply && <ApplyLink className="mt-[10px] w-full" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
