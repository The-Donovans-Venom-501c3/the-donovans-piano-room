import React from "react";
import Link from "next/link";
import { aboutNavigationPages } from "@/utils/general";

export default function ContentNav({ page }: { page: string }) {
  const isWhyChooseUs = page.includes("why-choose-us") || page === aboutNavigationPages.whyChooseUs;
  const isWhoWeServe = page.includes("who-we-serve") || page === aboutNavigationPages.whoWeServe;
  const isMembership = page.includes("membership") || page === aboutNavigationPages.membership;
  const isScholarship = page.includes("scholarship") || page === aboutNavigationPages.scholarship;
  const isFAQs = page.includes("faqs") || page === aboutNavigationPages.FAQs;

  return (
    <div className="flex h-fit w-full px-5">
      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] rounded-tl-xl laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] border-l-2 border-l-[#FEF8EE] ${isWhyChooseUs ? "shadow-[inset_0_5px_8px_0_#C5A5F399]" : "shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        style={{ backgroundColor: isWhyChooseUs ? "#D8BCFD" : "#FFEBD5" }}
        href="/about/why-choose-us"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Our mission
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isWhoWeServe ? "shadow-[inset_0_5px_8px_0_#C5A5F399]" : "shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        style={{ backgroundColor: isWhoWeServe ? "#D8BCFD" : "#FFEBD5" }}
        href="/about/who-we-serve"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Meet The Donovan
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isMembership ? "shadow-[inset_0_5px_8px_0_#C5A5F399]" : "shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        style={{ backgroundColor: isMembership ? "#D8BCFD" : "#FFEBD5" }}
        href="/about/membership"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Why the Piano Room
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isScholarship ? "shadow-[inset_0_5px_8px_0_#C5A5F399]" : "shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        style={{ backgroundColor: isScholarship ? "#D8BCFD" : "#FFEBD5" }}
        href="/about/scholarship/what-is-included"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Who we serve
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-[5px] border-r-[#FEF8EE] ${isScholarship ? "shadow-[inset_0_5px_8px_0_#C5A5F399]" : "shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        style={{ backgroundColor: isScholarship ? "#D8BCFD" : "#FFEBD5" }}
        href="/about/scholarship/what-is-included"
      >
        <p className="font-bold font-roboto text-primary-brown">
          Scholarship and access
        </p>
      </Link>

      <Link
        className={`flex flex-1 items-center justify-center px-3 py-4 text-[12px] rounded-tr-xl laptop:text-[16px] desktop:text-[18px] border-t-2 border-t-[#FEF8EE] border-r-2 border-r-[#FEF8EE] ${isFAQs ? "shadow-[inset_0_5px_8px_0_#C5A5F399]" : "shadow-[inset_0_5px_8px_0_#FFC89599]"}`}
        style={{ backgroundColor: isFAQs ? "#D8BCFD" : "#FFEBD5" }}
        href="/about/faqs"
      >
        <p className="font-bold font-roboto text-primary-brown">
          FAQs
        </p>
      </Link>
    </div>
  );
}