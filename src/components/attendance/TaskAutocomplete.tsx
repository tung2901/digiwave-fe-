import { useState, useEffect } from 'react'
import { AttendanceTask } from '@/types/attendance'
import { getTasks } from '@/request/attendance/task'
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
import Image from 'next/image'
import { useAttendanceTaskStore } from '@/store/attendance/attendanceTaskStore'

type Props = {
  value: Partial<AttendanceTask>
  onChange: (value?: Partial<AttendanceTask>) => void
  error?: string
}

export const TaskAutocomplete = ({ value, onChange, error }: Props) => {
  const [open, setOpen] = useState(false)
  const [tasks, setTasks, loading, setLoading] = useAttendanceTaskStore(
    (state) => [state.tasks, state.setTasks, state.loading, state.setLoading]
  )

  const fetchData = async () => {
    setLoading(true)
    try {
      const query = qs.stringify({
        pagination: {
          start: 0,
          limit: 1000
        }
      })
      const res = await getTasks(query)
      if (res && res.data && res.data.length > 0) {
        setTasks(res.data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tasks.length === 0 && !loading) fetchData()
  }, [loading, tasks])

  const handleOnChange = (id: string) => {
    const task = tasks.find((task) => task.id.toString() === id)
    onChange?.(task)
    setOpen(false)
  }

  const valueSelect = (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-[40px] flex items-center justify-between">
            <div>
              {value
                ? tasks.find((task) => task.id === value.id)?.name
                : 'Chọn công việc'}
            </div>
            <ChevronDown size={16} color="#7D7D80" />
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0 bg-white">
          <Command
            filter={(value, search) => {
              const task = tasks.find((task) => task.id.toString() === value)
              if (task?.name.toLowerCase().includes(search.toLowerCase()))
                return 1
              return 0
            }}
          >
            <CommandInput placeholder="Tìm kiếm..." />
            <CommandList>
              <CommandEmpty>Không có dữ liệu</CommandEmpty>
              <CommandGroup>
                {tasks.map((task) => (
                  <CommandItem
                    className="cursor-pointer"
                    key={task.id}
                    value={task.id.toString()}
                    onSelect={handleOnChange}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === task.id.toString()
                          ? 'opacity-100'
                          : 'opacity-0'
                      )}
                    />
                    {task.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error && (
        <div className="flex items-center gap-x-1.5">
          <Image
            src="/icons/warning-circle.svg"
            alt="warning"
            height={20}
            width={20}
            className="mt-1.5"
          />
          <p className="mt-2 self-start text-sm text-[#DE1135]">{error}</p>
        </div>
      )}
    </>
  )

  return loading ? <DefaultLoading color="black" /> : valueSelect
}
