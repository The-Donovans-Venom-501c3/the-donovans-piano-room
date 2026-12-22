import React from "react";
import HeroBox from "@/app/about/components/HeroBox";
import ImageCardGrid, {
  type ImageCardData,
} from "@/app/about/components/ImageCardGrid";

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

const cards: ImageCardData[] = [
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
    action: <ApplyLink className="mt-[10px] w-full" />,
  },
];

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

      <ImageCardGrid cards={cards} />
    </div>
  );
}
