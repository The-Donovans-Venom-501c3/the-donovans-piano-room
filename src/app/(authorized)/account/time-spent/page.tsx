import AccountAndSettingsNav from "@/components/atoms/AccountAndSettingsNav";
import AuthorizedWrapper1 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper1";
import { authorizedWrapperTitles, settingsNavigation } from "@/utils/general";
import "@/styles/primary-purple-scrollbar.css";

export default function TimeSpentPage() {
  return (
    <AuthorizedWrapper1
      pageTitle={authorizedWrapperTitles.AccountAndSettings}
      openedLink=""
    >
      <div className="h-full overflow-y-auto primary-purple-scrollbar pb-12 bg-[#FFF8F3]">
        <AccountAndSettingsNav currentPage={settingsNavigation.timeSpent} />

        <div className="w-full max-w-[1112px] mx-auto px-4 sm:px-6 mt-8">
          <div className="rounded-2xl border border-[#F6E2D1] bg-white p-10 text-center shadow-sm">
            <h1 className="font-montserrat text-3xl sm:text-4xl font-extrabold text-[#292524] tracking-tight">
              Time Spent Coming Soon.
            </h1>
          </div>
        </div>
      </div>
    </AuthorizedWrapper1>
  );
}
