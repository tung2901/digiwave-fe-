import { Check, FileText, X } from 'lucide-react'
import { truncateString } from '@/lib/utils'
import { get } from 'lodash'
import { convertCommonErrorMessage } from '@/util/error'
import { DefaultLoading } from '../Loading'
import { ErrorProgressBar, ProgressBar } from '../ProgressBar'
import { CommonTooltip } from '@/components/ui/tooltip'
import { useMemo } from 'react'

type Props = {
  file: any
  progress?: number
  error: string
  done?: boolean
}

export const DownloadItem = ({
  file,
  progress,
  error,
  done = false
}: Props) => {
  const isDone = useMemo(() => {
    if (progress) return progress >= 100
    return done
  }, [done, progress])

  const renderStatus = () => {
    if (error)
      return (
        <div className="flex flex-col">
          <div className="w-[24px] h-[24px] bg-red-500 rounded-full flex items-center justify-center">
            <X size={16} color="white" strokeWidth={3} />
          </div>
        </div>
      )
    else if (isDone)
      return (
        <div className="flex flex-col">
          <div className="w-[24px] h-[24px] bg-[#66B98B] rounded-full flex items-center justify-center">
            <Check size={16} color="white" strokeWidth={3} />
          </div>
        </div>
      )
    else
      return (
        <div>
          <DefaultLoading
            color="#7988E9"
            width="24px"
            height="24px"
          ></DefaultLoading>
        </div>
      )
  }

  return (
    <div>
      <div className="flex gap-x-3">
        <div className="grow">
          <div className="flex gap-x-2 items-center">
            <FileText size={16} color="#969699" />
            <div className="text-sm grow">{get(file, 'name', 'Tài liệu')}</div>
          </div>
          {progress && (
            <div className="w-full my-2">
              {error ? (
                <ErrorProgressBar />
              ) : (
                <ProgressBar progress={progress}></ProgressBar>
              )}
            </div>
          )}
        </div>
        {renderStatus()}
      </div>
      <div className="flex items-center justify-between text-xs text-gray-70">
        {/* <div>{file.path}</div> */}
        <div className="text-xs text-start text-gray-70 mt-1">
          <CommonTooltip content={get(file, 'path', 'Đường dẫn')}>
            {file.path ? truncateString(file.path, 48, 24, 24) : 'Đường dẫn'}
          </CommonTooltip>
        </div>
        <div>{file.size}</div>
      </div>
      {error && (
        <div className="mt-2 text-xs text-red-500">
          {get(error, 'error', 'Lỗi không xác định')}
        </div>
      )}
    </div>
  )
}
