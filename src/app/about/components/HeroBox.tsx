import Image from "next/image";
import React from "react";

export default function HeroBox({
  title,
  imageSrc,
  imageWidth,
  imageHeight,
  imageClassName = "",
  children,
}: {
  title: string;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  imageClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-[77px] bg-tertiary-yellow rounded-[12px] py-[30px] pl-[20px] pr-[42px]">
      <div className="flex flex-col gap-[16px]">
        <h2 className="font-montserrat text-6xl font-semibold text-primary-brown 3xl:text-7xl 4xl:text-8xl">
          {title}
        </h2>
        {children}
      </div>
      <Image
        src={imageSrc}
        width={imageWidth}
        height={imageHeight}
        alt=""
        className={`shrink-0 ${imageClassName}`}
      />
    </div>
  );
}