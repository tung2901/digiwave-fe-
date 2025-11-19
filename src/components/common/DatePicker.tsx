import classNames from 'classnames'
import { CalendarDays, ChevronDown } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import ReactDatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

type Props = {
  onChange: (date: Date) => void
}
export const DatePicker = ({ onChange }: Props) => {
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const datePickerRef = useRef<ReactDatePicker>(null)
  const datePickerOutSideRef = useRef<HTMLDivElement>(null)

  const toggleDatePicker = () => {
    setIsOpen(!isOpen)
    if (!isOpen && datePickerRef.current) {
      datePickerRef.current.setOpen(true)
    }
  }
  const CustomInput = () => (
    <div
      className={classNames(
        'border border-gray-200 bg-gray-25 p-3 flex items-center gap-x-3 rounded-xl',
        isOpen ? 'border-lightBlue-500' : 'border-gray-200'
      )}
      onClick={toggleDatePicker}
    >
      <CalendarDays
        height={16}
        width={16}
        className={classNames(isOpen ? 'text-lightBlue-500' : '')}
      />
      <ChevronDown
        height={16}
        width={16}
        className={classNames(
          '!transition-all',
          isOpen ? '!rotate-180 text-lightBlue-500' : ''
        )}
      />
    </div>
  )

  const handleOnChangeDatePicker = (date: Date) => {
    setStartDate(date)
    setIsOpen(false)
    onChange && onChange(date)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        datePickerOutSideRef.current &&
        !datePickerOutSideRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [datePickerOutSideRef])

  return (
    <div className="relative" ref={datePickerOutSideRef}>
      <ReactDatePicker
        selected={startDate}
        onChange={(date: Date | null) => handleOnChangeDatePicker(date as Date)}
        dateFormat="MMMM d, yyyy"
        customInput={<CustomInput />}
        open={isOpen}
        onCalendarOpen={() => setIsOpen(true)}
        onCalendarClose={() => setIsOpen(false)}
      />
    </div>
  )
}
