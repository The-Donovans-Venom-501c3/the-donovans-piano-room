import Image from "next/image";
import Link from "next/link";
import React from "react";
import HeroBox from "@/app/about/components/HeroBox";

const features = [
  {
    icon: "/about/why-the-piano-room/IconCalendar.svg",
    title: "Practice at home, on your schedule",
    text: "No driving to lessons. No set times. Sit down at the keyboard whenever it suits you.",
    colors: "border-[#E2812766] shadow-[0_4px_4px_0_#F0AA69B3]",
  },
  {
    icon: "/about/why-the-piano-room/IconGift.svg",
    title: "Free for those who qualify",
    text: "We are a nonprofit, so your budget never decides who gets to play.",
    colors: "border-primary-green/40 shadow-[0_4px_4px_0_#78C17499]",
  },
  {
    icon: "/about/why-the-piano-room/IconNote.svg",
    title: "Real skills from day one",
    text: "Reading notes, chords, rhythm, ear training and more. The stuff that makes playing feel natural.",
    colors: "border-[#CFB1DF] shadow-[0_4px_4px_0_#D8BCFD]",
  },
  {
    icon: "/about/why-the-piano-room/IconStar.svg",
    title: "Made by a real musician",
    text: "Built by The Donovan himself, not a faceless app.",
    colors: "border-primary-yellow/40 shadow-[0_4px_4px_0_#F6D66999]",
  },
];

export default function WhyThePianoRoomContent() {
  return (
    <div className="flex flex-col gap-[20px] mb-[55px]">
      <HeroBox
        title="Learn piano online, the way that works for you"
        imageSrc="/about/why-the-piano-room/CharacterCrescendoSpotlight.svg"
        imageWidth={220}
        imageHeight={200}
      >
        <p className="font-roboto text-[22px] text-primary-gray">
          Every lesson comes as a short video, a guided book, and a fun music game. Learn by watching, doing or listening, whatever clicks for you.
        </p>
        <Link
          href="/signup"
          className="self-start rounded-full bg-primary-purple px-[48px] py-[12px] font-roboto text-[16px] font-bold text-white"
        >
          Sign up for free
        </Link>
      </HeroBox>

      <ul
        role="list"
        className="grid grid-cols-1 gap-x-[30px] gap-y-[20px] mx-[20px] tablet:grid-cols-2"
      >
        {features.map((feature) => (
          <li
            key={feature.title}
            className={`flex items-start gap-[20px] rounded-[12px] border bg-[#FEF8EE] p-[20px] ${feature.colors}`}
          >
            <Image
              src={feature.icon}
              width={45}
              height={45}
              alt=""
              className="shrink-0"
            />
            <div className="flex flex-col gap-[8px]">
              <h3 className="font-roboto text-[24px] text-primary-purple">
                {feature.title}
              </h3>
              <p className="font-roboto text-[16px] leading-[1.6] text-primary-black">
                {feature.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
