import Image from "next/image";
import React from "react";

export type ImageCardData = {
  title: string;
  text: React.ReactNode;
  image?: string;
  action?: React.ReactNode;
};

export default function ImageCardGrid({ cards }: { cards: ImageCardData[] }) {
  return (
    <ul
      role="list"
      className="grid grid-cols-1 gap-[20px] mx-[20px] tablet:grid-cols-2 laptop:grid-cols-4"
    >
      {cards.map((card) => (
        <li
          key={card.title}
          className="flex flex-col gap-[15px] rounded-[12px] border-[3px] border-primary-purple/40 px-[10px] pt-[10px] pb-[20px] shadow-[0_4px_4px_0_#DDB5FD]"
        >
          {card.image && (
            <Image
              src={card.image}
              width={234}
              height={122}
              alt=""
              className="h-auto w-full"
            />
          )}
          <h3 className="font-roboto text-[24px] text-primary-purple">
            {card.title}
          </h3>
          <p className="font-roboto text-[16px] leading-[1.6] text-primary-black">
            {card.text}
          </p>
          {card.action}
        </li>
      ))}
    </ul>
  );
}