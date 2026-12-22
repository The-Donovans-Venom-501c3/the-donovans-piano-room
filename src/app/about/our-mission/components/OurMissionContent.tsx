import Image from "next/image";
import React from "react";

export default function OurMissionContent() {
  return (
    <div className="flex flex-col gap-[20px]">
      <div className="flex items-start justify-between gap-[77px] bg-tertiary-yellow rounded-[12px] py-[30px] pl-[20px] pr-[42px]">
        <div className="flex flex-col gap-[16px]">
          <h2 className="font-montserrat text-6xl font-semibold text-primary-brown 3xl:text-7xl 4xl:text-8xl">
            Music lessons for anyone who wants to learn
          </h2>
          <p className="font-roboto text-[22px] text-primary-gray">
            Great musicians are everywhere. The money to pay for lessons is not, and The Donovan&apos;s Piano Room was built to change that. We teach piano and music online, and we make it free for families who qualify.
          </p>
        </div>
        <Image
          src="/about/our-mission/CharacterMelodyDancing.svg"
          width={176}
          height={203}
          alt=""
          className="shrink-0"
        />
      </div>

      <figure className="flex items-center gap-[24px] rounded-[12px] bg-white px-[24px] py-[24px] border-2 border-[#E2812733] shadow-[0_4px_4px_0_#F1AC6A66] mx-[12px]">
        <Image
          src="/about/our-mission/CharacterAllegroSinging.svg"
          width={115}
          height={68}
          alt=""
          className="shrink-0"
        />
        <div className="flex flex-col gap-[24px]">
          <blockquote className="font-roboto text-[22px] text-primary-black">
            It is my unequivocal mission to ensure that music is universally accessible, so that no matter where you are, if you have desire to learn music, you will have access to learn.
          </blockquote>
          <figcaption className="font-roboto text-[22px] text-primary-purple">
            — The Donovan, CEO &amp; Founder
          </figcaption>
        </div>
      </figure>

      <div className="flex items-center gap-[10px] rounded-[12px] border-2 border-primary-purple/20 bg-[#FBF5FF] p-[20px] shadow-[0_4px_4px_0_#ECD6FEB3] mx-[12px] mb-[55px]">
        <Image
          src="/about/our-mission/CharacterAllegroGrinning.svg"
          width={90}
          height={64}
          alt=""
          className="shrink-0"
        />
        <p className="font-roboto text-[22px] text-primary-black">
          We are part of The Donovan&apos;s Venom, a 501(c)(3) nonprofit founded in 2014. That is how we keep music lessons free for the kids and seniors who need it most. No one should miss out on music because of the price tag.
        </p>
      </div>
    </div>
  );
}
