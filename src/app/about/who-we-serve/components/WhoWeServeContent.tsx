import React from "react";
import HeroBox from "@/app/about/components/HeroBox";
import ImageCardGrid, {
  type ImageCardData,
} from "@/app/about/components/ImageCardGrid";

// TODO: add `image` to each card once UX sends the artwork.
const cards: ImageCardData[] = [
  {
    title: "Kids and teens",
    text: "Piano lessons for kids and teens that build focus and confidence, these skills tend to show up in their school work too.",
  },
  {
    title: "Adults",
    text: "It is never too late, and you are not too rusty. Learn piano on your own schedule.",
  },
  {
    title: "Seniors",
    text: "Free piano lessons for seniors 60 and up. Good for the mind, the memory, and plain joy.",
  },
  {
    title: "Families who need aid",
    text: "Our scholarships make lessons completely free for qualifying families.",
  },
];

export default function WhoWeServeContent() {
  return (
    <div className="flex flex-col gap-[20px] mb-[20px]">
      {/* TODO: replace the placeholder mascot with UX's artwork. */}
      <HeroBox
        title="Piano lessons for every learner at every age"
        imageSrc="/about/our-mission/CharacterAllegroGrinning.svg"
        imageWidth={220}
        imageHeight={156}
      >
        <p className="font-roboto text-[22px] text-primary-gray">
          Discover piano lessons and learning opportunities designed for your
          age, goals and learning style.
        </p>
      </HeroBox>

      <ImageCardGrid cards={cards} />
    </div>
  );
}
