import React from 'react'

type Props = {
  className?: string
  color?: string
  size?: number
}

export const FilePDFIconSvg = ({ className, color, size }: Props) => {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M49.98 90V10H195L230 45V230H40M180 10V60H230M165 190V120H205M165 155H195M30 120H45C65 120 67.5 132.5 67.5 140C67.5 147.5 65 160 45 160H32.5V180H30V120ZM95 180V120H112.05C123.42 120 135 125 135 150C135 175 123.42 180 112.05 180H95Z"
        stroke={color}
        strokeWidth="20"
      />
    </svg>
  )
}
