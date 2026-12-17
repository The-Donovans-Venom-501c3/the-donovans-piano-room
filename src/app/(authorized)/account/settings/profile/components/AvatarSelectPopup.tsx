'use client'

import Button3 from '@/components/atoms/Button3'
import { profileAtom } from '@/utils/stores'
import CloseIcon from '@mui/icons-material/Close'
import { useAtomValue, useSetAtom } from 'jotai'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { updateUser } from '@/lib/api/userService'

interface AvatarSelectPopupProps {
  avatar: string
  setAvatar: (avatar: string) => void
  closeSelectingAvatar: () => void
}

export default function AvatarSelectPopup({
  avatar,
  setAvatar,
  closeSelectingAvatar,
}: AvatarSelectPopupProps) {
  const [selectedAvatar, setSelectedAvatar] = useState(avatar)
  const setProfile = useSetAtom(profileAtom)
  const profile = useAtomValue(profileAtom)
  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSelectedAvatar(avatar)
  }, [avatar])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        closeSelectingAvatar()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [closeSelectingAvatar])

  const submitNewAvatar = async () => {
    try {
      if (!profile?.email) return
      const { ok } = await updateUser({
        picture: selectedAvatar,
        email: profile.email,
      })
      if (ok) {
        setProfile((prev: any) =>
          prev
            ? {
                ...prev,
                picture: selectedAvatar,
              }
            : prev
        )
        setAvatar(selectedAvatar)
      }
    } catch (error) {
      console.error('Failed to update avatar:', error)
    } finally {
      closeSelectingAvatar()
    }
  }

  return (
    <div className="fixed inset-0 z-[220] bg-black/50 flex items-center justify-center">
      <div
        ref={popupRef}
        className="relative w-[90vw] max-w-[460px] max-h-[75vh] bg-primary-skin rounded-2xl px-6 py-6 overflow-y-auto shadow-xl"
      >
        <div className="flex justify-between items-center">
          <p className="text-2xl md:text-3xl font-medium">Select your avatar</p>
          <button
            type="button"
            onClick={closeSelectingAvatar}
            aria-label="Close avatar selector"
            className="cursor-pointer hover:opacity-75"
          >
            <CloseIcon className="text-3xl md:text-4xl" />
          </button>
        </div>

        <div className="grid grid-cols-3 mt-5 gap-4 justify-items-center">
          {avatarList.map((avatarItem: AvatarItem) => (
            <button
              key={avatarItem.id}
              type="button"
              onClick={() => setSelectedAvatar(avatarItem.path)}
              aria-label={avatarItem.name}
              className={`relative w-24 h-24 rounded-full border-primary-purple cursor-pointer transition-transform duration-200 ease-out hover:scale-105 will-change-transform ${
                avatarItem.path === selectedAvatar ? 'border-[3px]' : 'border-0'
              }`}
            >
              <Image
                src={avatarItem.path}
                fill
                alt={avatarItem.name}
                className="rounded-full object-cover"
                quality={100}
                priority={true}
              />
            </button>
          ))}
        </div>

        {selectedAvatar !== avatar && (
          <div className="flex w-full justify-end mt-6">
            <Button3
              text="Save changes"
              style={{ width: '9rem' }}
              onClick={submitNewAvatar}
            />
          </div>
        )}
      </div>
    </div>
  )
}

interface AvatarItem {
  id: number
  path: string
  name: string
}

const avatarList: AvatarItem[] = [
  { id: 1, path: '/profile/Settings/Avatar default.svg', name: 'Default Avatar' },
  { id: 2, path: '/profile/Settings/Avatar 2.svg', name: 'Avatar 2' },
  { id: 3, path: '/profile/Settings/Avatar 3.svg', name: 'Avatar 3' },
  { id: 4, path: '/profile/Settings/Avatar 4.svg', name: 'Avatar 4' },
  { id: 5, path: '/profile/Settings/Avatar 5.svg', name: 'Avatar 5' },
  { id: 6, path: '/profile/Settings/Avatar 6.svg', name: 'Avatar 6' },
  { id: 7, path: '/profile/Settings/Avatar 7.svg', name: 'Avatar 7' },
  { id: 8, path: '/profile/Settings/Avatar 8.svg', name: 'Avatar 8' },
  { id: 9, path: '/profile/Settings/Avatar 9.svg', name: 'Avatar 9' },
  { id: 10, path: '/profile/Settings/Avatar 10.svg', name: 'Avatar 10' },
  { id: 11, path: '/profile/Settings/Avatar 11.svg', name: 'Avatar 11' },
  { id: 12, path: '/profile/Settings/Avatar 12.svg', name: 'Avatar 12' },
  { id: 13, path: '/profile/Settings/Avatar 13.svg', name: 'Avatar 13' },
  { id: 14, path: '/profile/Settings/Avatar 14.svg', name: 'Avatar 14' },
  { id: 15, path: '/profile/Settings/Avatar 15.svg', name: 'Avatar 15' },
]