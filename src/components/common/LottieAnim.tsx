'use client'
import React from 'react'
import Lottie from 'react-lottie'
import * as lottieLoading from '../lotties/loading.json'

type Props = {
  height?: number
  width?: number
}

export const LottieAnim = ({ height = 36, width = 36 }: Props) => {
  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: lottieLoading,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice'
    }
  }
  return (
    <div>
      <Lottie options={defaultOptions} height={height} width={width} />
    </div>
  )
}
