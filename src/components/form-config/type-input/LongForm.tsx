import { InputField } from '@/components/common/InputField'
import React, { useState } from 'react'

type Props = {
  title?: string
  initValue?: string
}

export const LongForm = ({ title, initValue }: Props) => {
  const [value, setValue] = useState(initValue ?? '')

  return (
    <div className="flex flex-col gap-2">
      <span className="">{title}</span>
      <div className="">
        <InputField
          placeholder="Nhập dữ liệu"
          value={value}
          onChange={setValue}
          minRows={5}
          disabled
        />
      </div>
    </div>
  )
}
