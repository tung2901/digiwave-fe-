import React from 'react'
import dynamic from 'next/dynamic'
import { ApexOptions } from 'apexcharts'

// Dynamically import the ApexCharts component to avoid SSR issues
const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

interface CustomChartProps {
  options: ApexOptions
  series: ApexAxisChartSeries | ApexNonAxisChartSeries
  type:
    | 'line'
    | 'bar'
    | 'area'
    | 'pie'
    | 'donut'
    | 'radialBar'
    | 'scatter'
    | 'bubble'
    | 'heatmap'
    | 'candlestick'
    | 'radar'
    | 'polarArea'
    | 'rangeBar'
    | 'treemap'
  height?: string | number
  width?: string | number
}

export const CustomChart: React.FC<CustomChartProps> = ({
  options,
  series,
  type,
  height = 350,
  width = '100%'
}) => {
  return (
    <div>
      <ReactApexChart
        options={options}
        series={series}
        type={type}
        height={height}
        width={width}
      />
    </div>
  )
}
