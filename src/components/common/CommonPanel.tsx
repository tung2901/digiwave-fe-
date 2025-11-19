import React, { PropsWithChildren } from 'react'

type Props = {
  show?: boolean
}
const CommonPanel = ({ show, children }: PropsWithChildren<Props>) => {
  return (
    show && (
      <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/60">
        {children}
      </div>
    )
  )
}

export default CommonPanel
