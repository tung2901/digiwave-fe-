import { InputField } from '@/components/common/InputField'
import React, { useState } from 'react'

type Props = {
  title?: string
  initValue?: string
}

export const NumberForm = ({ title, initValue }: Props) => {
  const [value, setValue] = useState(initValue ?? '')

  return (
    <div className="flex flex-col gap-2">
      <span className="">{title}</span>
      <div className="">
        <InputField
          placeholder="Nhập dữ liệu"
          value={value}
          onChange={setValue}
          type="number"
          disabled
        />
      </div>
    </div>
  )
}
