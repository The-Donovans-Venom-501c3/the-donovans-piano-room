"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useModalDialog } from "@/utils/useModalDialog";

// A modal that shows a poster with a play button, and only loads the YouTube
// player once the visitor presses play. Render it when it should open, and
// stop rendering it in `onClose`.
export default function VideoDialog({
  videoId,
  title,
  posterSrc,
  posterWidth,
  posterHeight,
  onClose,
}: {
  videoId: string;
  title: string;
  posterSrc: string;
  posterWidth: number;
  posterHeight: number;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog();
  const titleId = useId();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // The play button disappears when the player appears, so move focus to the
  // player instead of letting it fall back to the page
  useEffect(() => {
    if (isPlaying) iframeRef.current?.focus();
  }, [isPlaying]);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Fires for the Close button, Escape, and clicks on the backdrop alike.
      // In development, Strict Mode closes and reopens the dialog when it
      // mounts, and that close event arrives after it has reopened: ignore it.
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      // A click on the dialog element itself, not its content, is a click on the backdrop
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      // `m-auto` centers the dialog: the global `* { margin: 0 }` reset in
      // globals.css removes the margin browsers use to center it
      className="m-auto w-[min(1290px,95vw)] max-w-none rounded-[20px] bg-[#3F3B3C]/60 backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-[20px] px-[min(68px,5vw)] pb-[min(28px,4vw)] pt-[20px]">
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>

        <button
          type="button"
          onClick={close}
          className="flex items-center gap-[8px] self-end font-roboto text-[20px] text-white"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[24px] w-[24px]">
            <path
              d="M5 5l14 14M19 5L5 19"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          Close
        </button>

        <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-black">
          {isPlaying ? (
            <iframe
              ref={iframeRef}
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label={`Play video: ${title}`}
              className="absolute inset-0"
            >
              <Image
                src={posterSrc}
                width={posterWidth}
                height={posterHeight}
                alt=""
                className="h-full w-full object-cover"
              />
              <Image
                src="/about/FAQs/PlayButton.svg"
                width={138}
                height={138}
                alt=""
                className="absolute left-1/2 top-1/2 w-[clamp(64px,10vw,138px)] -translate-x-1/2 -translate-y-1/2"
              />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
