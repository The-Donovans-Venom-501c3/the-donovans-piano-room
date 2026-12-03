import Image from "next/image";
import "./GameBreakIntro.scss";

export default function GameBreakIntro({
  description,
  prompt,
}: {
  description: string;
  prompt: string;
}) {
  return (
    <div className="hero-section">
      <div className="mascot-wrapper">
        <Image
          src="/games/yellowGuy.svg"
          alt="Yellow Headphone Mascot"
          width={315}
          height={235}
          className="mascot-img"
        />
      </div>
      <h2 className="main-heading font-montserrat">
        Let&apos;s take a<br />game break!
      </h2>
      <p className="sub-description font-roboto">{description}</p>
      <p className="action-prompt font-roboto">{prompt}</p>
    </div>
  );
}
