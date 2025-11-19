import { useState, useEffect } from 'react'
import { AttendanceStaff, AttendanceTask } from '@/types/attendance'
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
import { DefaultLoading } from '../common/Loading'
import qs from 'qs'
import { getStaffs } from '@/request/attendance/staff'

type Props = {
  currentValue?: string
  onChange?: (value?: AttendanceStaff) => void
}

export const StaffAutocomplete = ({ currentValue, onChange }: Props) => {
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [staffs, setStaffs] = useState<AttendanceStaff[]>([])

  const fetchData = async () => {
    setLoading(true)
    try {
      const query = qs.stringify({
        pagination: {
          start: 0,
          limit: 1000
        }
      })
      const res = await getStaffs(query)
      if (res && res.data && res.data.length > 0) {
        setStaffs(res.data)
        onChange?.(res.data[0].id.toString())
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (loading) return
    const currentStaff = staffs.find((staff) => staff.id.toString() === value)
    onChange?.(currentStaff)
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
              ? staffs.find((staff) => staff.id.toString() === value)?.fullName
              : 'Chọn công việc'}
          </div>
          <ChevronDown size={16} color="#7D7D80" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 bg-white">
        <Command
          filter={(value, search) => {
            const staff = staffs.find((staff) => staff.id.toString() === value)
            if (staff?.fullName.toLowerCase().includes(search.toLowerCase()))
              return 1
            return 0
          }}
        >
          <CommandInput placeholder="Tìm kiếm..." />
          <CommandList>
            <CommandEmpty>Không có dữ liệu</CommandEmpty>
            <CommandGroup>
              {staffs.map((staff) => (
                <CommandItem
                  className="cursor-pointer"
                  key={staff.id}
                  value={staff.id.toString()}
                  onSelect={(currentValue) => {
                    setValue(currentValue === value ? '' : currentValue)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === staff.id.toString()
                        ? 'opacity-100'
                        : 'opacity-0'
                    )}
                  />
                  {staff.fullName}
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
