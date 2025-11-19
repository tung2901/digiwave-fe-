import { useEffect, useState } from 'react'
import Image from 'next/image'

type Props = {
  value: string
  row: number
  column: string
  updateMyData: (index: number, id: string, value: string) => void
  error?: string
  [key: string]: any
}

export const EditableCell = ({
  value: initialValue,
  row,
  column,
  updateMyData,
  error,
  ...rest // This is a custom function that we supplied to our table instance
}: Props) => {
  // We need to keep and update the state of the cell normally
  const [value, setValue] = useState(initialValue)

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value)
  }

  // We'll only update the external data when the input is blurred
  const onBlur = () => {
    updateMyData(row, column, value)
  }

  // If the initialValue is changed external, sync it up with our state
  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  return (
    <div className="flex flex-col gap-y-1.5">
      <input
        className="mr-2 w-full text-md px-2 font-normal outline-none bg-gray-5 border-b border-gray-20 py-1"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        {...rest}
      />
      {error && (
        <div className="flex items-center gap-x-1.5">
          {' '}
          <Image
            src="/icons/warning-circle.svg"
            alt="warning"
            height={20}
            width={20}
            className="mt-1.5"
          />
          <p className="mt-2 self-start text-sm text-[#DE1135]">{error}</p>{' '}
        </div>
      )}
    </div>
  )
}
