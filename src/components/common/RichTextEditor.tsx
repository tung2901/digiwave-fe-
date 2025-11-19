import React, { useState } from 'react'

// import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import classNames from 'classnames'
import dynamic from 'next/dynamic'

const ReactQuillNoSSR = dynamic(() => import('react-quill'), {
  ssr: false
})

type Props = {
  initValue: string
  placeholder?: string
  customClassNames?: string
  onChange: (value: string) => void
}

export const RichTextEditor = ({
  initValue,
  placeholder,
  customClassNames,
  onChange
}: Props) => {
  const [value, setValue] = useState(initValue)

  const handleOnChange = (value: string) => {
    setValue(value)
    onChange(value)
  }

  return (
    <ReactQuillNoSSR
      theme="snow"
      value={value}
      onChange={handleOnChange}
      placeholder={placeholder}
      className={classNames(customClassNames)}
    />
  )
}
