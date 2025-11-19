'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Check, ChevronDown } from 'lucide-react'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '../ui/command'
import { cn } from '@/lib/utils'
import { useUserSelect } from '@/hooks/useUserSelect'
import { DefaultLoading } from './Loading'

type Props = {
  currentValue?: string
  onChange?: (value?: string) => void
}

export const UserAutocomplete = ({ currentValue, onChange }: Props) => {
  const { users, loading } = useUserSelect()

  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')

  useEffect(() => {
    if (loading) return
    onChange?.(value)
  }, [onChange, value])

  useEffect(() => {
    if (loading) return
    if (currentValue) {
      setValue(currentValue)
    }
  }, [currentValue, loading])

  const valueSelect = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-[40px] flex items-center justify-between">
          <div>
            {value
              ? users.find((user) => user.id.toString() === value)?.username
              : 'Chọn tài khoản'}
          </div>
          <ChevronDown size={16} color="#7D7D80" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 bg-white">
        <Command
          filter={(value, search) => {
            const user = users.find((user) => user.id.toString() === value)
            if (user?.username.toLowerCase().includes(search.toLowerCase()))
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
                  onSelect={(currentValue) => {
                    setValue(currentValue === value ? '' : currentValue)
                    setOpen(false)
                  }}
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
