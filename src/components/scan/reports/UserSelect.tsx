'use client'
import React, { useEffect, useState } from 'react'
import { useUserSelect } from '@/hooks/useUserSelect'
import { DefaultLoading } from '@/components/common/Loading'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { Check, ChevronDown } from 'lucide-react'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import { cn } from '@/lib/utils'

type Props = {
  onChange: (value: string) => void
  groups?: string[]
}
export const UserSelect = ({ onChange, groups }: Props) => {
  const { users, loading } = useUserSelect(groups)
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')

  const handleOnChange = (id: string) => {
    if (id === value) {
      setValue('')
      onChange?.('')
      return
    }
    setValue(id)
    onChange?.(id)
    setOpen(false)
  }

  const valueSelect = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-[40px] flex items-center justify-between">
          <div>
            {value
              ? users.find((user) => user.id.toString() === value)?.username
              : 'Chọn công việc'}
          </div>
          <ChevronDown size={16} color="#7D7D80" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 bg-white">
        <Command
          filter={(value, search) => {
            if (!search || !value) return 1
            const user = users.find((user) => user.id.toString() === value)
            if (!user) return 0
            if (
              user.fullName &&
              user.fullName.toLowerCase().includes(search.toLowerCase())
            )
              return 1
            if (
              user.username &&
              user.username.toLowerCase().includes(search.toLowerCase())
            )
              return 1
            return 0
          }}
        >
          <CommandInput placeholder="Tìm kiếm..." />
          <CommandList>
            <CommandEmpty>Không có dữ liệu</CommandEmpty>
            <CommandGroup>
              {users.map((user) => (
                <CommandItem
                  className="cursor-pointer"
                  key={user.id}
                  value={user.id.toString()}
                  onSelect={handleOnChange}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === user.id.toString() ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {user.username}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )

  return loading ? <DefaultLoading color="black" /> : valueSelect
}
