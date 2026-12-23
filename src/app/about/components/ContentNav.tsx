import React from "react";
import Link from "next/link";
import { aboutNavigationPages } from "@/utils/general";

export default function ContentNav({ page }: { page: string }) {
  const isOurMission = page.includes("our-mission") || page === aboutNavigationPages.ourMission;
  const isMeetTheDonovan = page.includes("meet-the-donovan") || page === aboutNavigationPages.meetTheDonovan;
  const isWhyThePianoRoom = page.includes("why-the-piano-room") || page === aboutNavigationPages.whyThePianoRoom;
  const isWhoWeServe = page.includes("who-we-serve") || page === aboutNavigationPages.whoWeServe;
  const isScholarshipAndAccess = page.includes("scholarship-and-access") || page === aboutNavigationPages.scholarshipAndAccess;
  const isFAQs = page.includes("faqs") || page === aboutNavigationPages.FAQs;

  return (
    <div className="flex h-fit w-full px-5">
      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] rounded-tl-xl laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] border-l-2 border-l-[#FEF8EE] ${isOurMission ? "bg-secondary-purple shadow-[inset_0_5px_8px_0_#C5A5F399]" : "bg-tertiary-yellow shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        href="/about/our-mission"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Our mission
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isMeetTheDonovan ? "bg-secondary-purple shadow-[inset_0_5px_8px_0_#C5A5F399]" : "bg-tertiary-yellow shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        href="/about/meet-the-donovan"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Meet The Donovan
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isWhyThePianoRoom ? "bg-secondary-purple shadow-[inset_0_5px_8px_0_#C5A5F399]" : "bg-tertiary-yellow shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        href="/about/why-the-piano-room"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Why the Piano Room
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isWhoWeServe ? "bg-secondary-purple shadow-[inset_0_5px_8px_0_#C5A5F399]" : "bg-tertiary-yellow shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        href="/about/who-we-serve"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Who we serve
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isScholarshipAndAccess ? "bg-secondary-purple shadow-[inset_0_5px_8px_0_#C5A5F399]" : "bg-tertiary-yellow shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        href="/about/scholarship-and-access"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Scholarship and access
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] rounded-tr-xl laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-2 border-r-[#FEF8EE] ${isFAQs ? "bg-secondary-purple shadow-[inset_0_5px_8px_0_#C5A5F399]" : "bg-tertiary-yellow shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        href="/about/faqs"
      >
        <p className="font-bold font-roboto text-primary-brown">
          FAQs
        </p>
      </Link>
    </div>
  );
}