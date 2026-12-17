"use client"

import { useState } from "react"
import Image from "next/image"
import EditIcon from "@mui/icons-material/Edit"
import { useAtom } from "jotai"
import { profileAtom } from "@/utils/stores"
import { authorizedWrapperTitles, settingsNavigation } from "@/utils/general"
import AccountForm from "./components/AccountForm"
import AvatarSelectPopup from "./components/AvatarSelectPopup"
import AccountAndSettingsNav from "@/components/atoms/AccountAndSettingsNav"
import AuthorizedWrapper1 from "@/components/ContentWrappers/authorized-1/AuthorizedWrapper1"

const DEFAULT_AVATAR = "/profile/Settings/Avatar default.svg"

export default function Page() {
  const [profile, setProfile] = useAtom(profileAtom)
  const [isAvatarOpen, setIsAvatarOpen] = useState(false)

  const currentAvatar = profile?.picture || DEFAULT_AVATAR

  const handleAvatarChange = (newAvatar: string) => {
    setProfile((prev: any) => (prev ? { ...prev, picture: newAvatar } : prev))
  }

  return (
    <AuthorizedWrapper1 pageTitle={authorizedWrapperTitles.AccountAndSettings}>
      <div className="h-[80.8vh] overflow-y-auto">
        <AccountAndSettingsNav currentPage={settingsNavigation.profile} />

        <div className="w-full mt-[1%]">
          <div className="flex w-full justify-between items-start gap-6">
            <AccountForm />

            {profile && (
              <div className="w-[34%] min-h-[75vh] bg-[#FFF2DF] rounded-3xl p-8 flex flex-col items-center">
                <div className="relative mt-6 h-32 w-32">
                  <Image
                    src={currentAvatar}
                    fill
                    alt={profile.displayName || profile.fullName || "User avatar"}
                    className="rounded-full object-cover"
                    priority
                  />

                  <button
                    type="button"
                    onClick={() => setIsAvatarOpen(true)}
                    aria-label="Edit avatar"
                    className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-[#D8B4FE] hover:bg-[#C084FC] text-purple-950 flex items-center justify-center shadow-md transition-colors cursor-pointer"
                  >
                    <EditIcon fontSize="small" />
                  </button>
                </div>

                <h2 className="mt-5 text-4xl font-montserrat text-[#5C3A21] text-center">
                  {profile.displayName || profile.fullName}
                </h2>

                <span className="mt-2 text-lg text-purple-700 underline underline-offset-4 text-center">
                  Monthly Membership
                </span>
              </div>
            )}
          </div>
        </div>

        {isAvatarOpen && (
          <AvatarSelectPopup
            avatar={currentAvatar}
            setAvatar={handleAvatarChange}
            closeSelectingAvatar={() => setIsAvatarOpen(false)}
          />
        )}
      </div>
    </AuthorizedWrapper1>
  )
}