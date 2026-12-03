import GameBreakIntro from "@/components/GameBreakIntro/GameBreakIntro";

export default function PlayroomDashboard() {
  return (
    <div className="flex w-full items-start gap-[48px]">
      <GameBreakIntro
        description="Woohoo! It&apos;s time for some musical fun and games!"
        prompt="Pick a super-fun music game!"
      />
      <div className="flex flex-1 flex-col gap-[2rem]">
        {/* TODO: Playroom game cards */}
      </div>
    </div>
  );
}
