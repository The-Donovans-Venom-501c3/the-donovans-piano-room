"use client"
import { authorizedWrapperTitles, settingsNavigation } from "@/utils/general";
import AccountForm from "./components/AccountForm"
import AccountAndSettingsNav from "@/components/atoms/AccountAndSettingsNav";
import AuthorizedWrapper1 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper1";

export default function Page() {
  return (
    <AuthorizedWrapper1 pageTitle={authorizedWrapperTitles.AccountAndSettings}>
      <div className="h-[80.8vh] overflow-y-auto">
        <AccountAndSettingsNav currentPage={settingsNavigation.profile}/>
        <div className="w-full mt-[1%]">
          <div className="flex w-full justify-between">
            <AccountForm />
          </div>
        </div>
      </div>
    </AuthorizedWrapper1>
  )
}