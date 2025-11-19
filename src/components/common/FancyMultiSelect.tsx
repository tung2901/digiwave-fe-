'use client'

import * as React from 'react'
import { Check, X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import { Command as CommandPrimitive } from 'cmdk'
import { cn } from '@/lib/utils'

type SelectOption = Record<'value' | 'label', string>

type Props = {
  options: SelectOption[]
  onChange?: (value: SelectOption[]) => void
  isMultiSelect?: boolean
  defaultValue?: SelectOption[]
}

export function FancyMultiSelect({
  options,
  onChange,
  isMultiSelect = true,
  defaultValue
}: Props) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [open, setOpen] = React.useState(false)
  const [selected, setSelected] = React.useState<SelectOption[]>([])
  const [inputValue, setInputValue] = React.useState('')

  const handleUnselect = React.useCallback((option: SelectOption) => {
    setSelected((prev) => prev.filter((s) => s.value !== option.value))
  }, [])

  const handleChangeValue = React.useCallback(
    (value: SelectOption) => {
      if (!value) return

      if (selected.some((s) => s.value === value.value)) {
        handleUnselect(value)
        return
      }

      if (isMultiSelect) {
        onChange?.([...selected, value])
        setSelected((prev) => [...prev, value])
      } else {
        onChange?.([value])
        setSelected([value])
      }
    },
    [handleUnselect, isMultiSelect, onChange, selected]
  )

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const input = inputRef.current
      if (input) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          if (input.value === '') {
            setSelected((prev) => {
              const newSelected = [...prev]
              newSelected.pop()
              return newSelected
            })
          }
        }
        // This is not a default behaviour of the <input /> field
        if (e.key === 'Escape') {
          input.blur()
        }
      }
    },
    []
  )

  React.useEffect(() => {
    if (options && selected.length > 0) setSelected([])
  }, [options])

  React.useEffect(() => {
    if (defaultValue) setSelected(defaultValue)
  }, [defaultValue])

  return (
    <Command onKeyDown={handleKeyDown} className="overflow-visible bg-white">
      <div className="flex flex-col">
        {/* Avoid having the "Search" Icon */}
        <CommandPrimitive.Input
          ref={inputRef}
          value={inputValue}
          onValueChange={setInputValue}
          onBlur={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          placeholder="Chọn giá trị mặc định"
          className="flex-1 w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-[40px] placeholder:text-muted-foreground"
          disabled={!options || options.length === 0}
        />
        <div className="flex flex-wrap gap-1 mt-2">
          {selected.map((option) => {
            return (
              <Badge key={option.value} variant="secondary">
                {option.label}
                <button
                  className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleUnselect(option)
                    }
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                  onClick={() => handleUnselect(option)}
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </button>
              </Badge>
            )
          })}
        </div>
      </div>
      <div className="relative mt-2">
        <CommandList>
          {open && options.length > 0 ? (
            <div className="absolute top-0 z-10 w-full rounded-md border bg-white text-popover-foreground shadow-md outline-none animate-in">
              <CommandGroup className="h-full overflow-auto">
                {options.map((option) => {
                  return (
                    <CommandItem
                      key={option.value}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onSelect={(value) => {
                        setInputValue('')
                        handleChangeValue(option)
                      }}
                      className={'cursor-pointer'}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          selected.some((s) => s.value === option.value)
                            ? 'opacity-100'
                            : 'opacity-0'
                        )}
                      />
                      {option.label}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </div>
          ) : null}
        </CommandList>
      </div>
    </Command>
  )
}
