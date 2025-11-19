'use client'
import classNames from 'classnames'
import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from '@/hooks/custom/useRouter'

type Props = {
  options?: Array<any>
}
export const NavigationMenuDropDown = ({ options }: Props) => {
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
  const [isDropdownVisible, setIsDropdownVisible] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null) // Ref to store the timeout
  const router = useRouter()

  const handleMouseEnter = (link: string) => {
    setHoveredLink(link)
    setIsDropdownVisible(true)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current) // Clear any existing timeout
    }
  }

  const handleMouseLeave = () => {
    // Start a timeout to hide the dropdown after 2 seconds
    timeoutRef.current = setTimeout(() => {
      setIsDropdownVisible(false)
      setHoveredLink(null)
    }, 500)
  }

  useEffect(() => {
    return () => {
      // Cleanup the timeout on component unmount
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  const handleItemClick = (itemKey: string) => {
    router.push(itemKey)
  }
  return (
    <ul className="flex gap-5 items-center list-none">
      {options &&
        options
          .filter((option) => option.isAllowed)
          .map((menu, index) => {
            return (
              <li
                className="relative list-item h-max cursor-pointer"
                onMouseEnter={() => handleMouseEnter(menu.value)}
                onMouseLeave={handleMouseLeave}
                key={index}
              >
                <div className="flex items-center gap-x-2">
                  {menu.icon}
                  <div className="text-sm">{menu.title}</div>
                </div>
                <ul
                  className={classNames(
                    'absolute translate-y-[14px] h-max max-h-[500px] overflow-y-auto border border-gray-20 list-none text-gray-100 bg-white shadow-lg',
                    isDropdownVisible && hoveredLink === menu.value
                      ? 'block'
                      : 'hidden',
                    menu.options
                      .filter((option: any) => option.isAllowed).length <= 4 ? "flex flex-col w-max" : "grid grid-cols-2 w-[500px]"
                  )}
                >
                  {menu.options
                    .filter((option: any) => option.isAllowed)
                    .map((option: any, index: number) => {
                      if (option.isAllowed) {
                        return (
                          <div key={index} onClick={() => handleItemClick(option.path)}>
                            <li
                              className="hover:bg-gray-20 px-5 py-3 text-start cursor-pointer"
                              key={option.label}
                            >
                              <span className="!text-sm">{option.label}</span>
                            </li>
                          </div>
                        )
                      }
                    })}
                </ul>
              </li>
            )
          })}
    </ul>
  )
}
