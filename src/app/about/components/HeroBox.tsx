import Image from "next/image";
import React from "react";

export default function HeroBox({
  title,
  imageSrc,
  imageWidth,
  imageHeight,
  imageClassName = "",
  wideTitle = false,
  children,
}: {
  title: string;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  imageClassName?: string;
  wideTitle?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] grid-rows-[auto_1fr] items-start gap-x-[77px] gap-y-[16px] bg-tertiary-yellow rounded-[12px] py-[30px] pl-[20px] pr-[42px]">
      <h2
        className={`font-montserrat text-6xl font-semibold text-primary-brown 3xl:text-7xl 4xl:text-8xl ${
          wideTitle ? "col-span-2" : ""
        }`}
      >
        {title}
      </h2>
      <div className="col-start-1 flex flex-col gap-[16px]">
        {children}
      </div>
      <Image
        src={imageSrc}
        width={imageWidth}
        height={imageHeight}
        alt=""
        className={`col-start-2 ${
          wideTitle ? "row-start-2" : "row-span-2 row-start-1"
        } ${imageClassName}`}
      />
    </div>
  );
}