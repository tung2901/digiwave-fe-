import { Check, FileText, X } from 'lucide-react'
import { ErrorProgressBar, ProgressBar } from '../common/ProgressBar'
import { DefaultLoading } from '../common/Loading'
import { CommonTooltip } from '../ui/tooltip'
import { truncateString } from '@/lib/utils'
import { get } from 'lodash'
import { convertCommonErrorMessage } from '@/util/error'

type Props = {
  file: {
    name: string
    size: string
    path: string
  }
  progress: number
  error: string
}

export const UploadFileItem = ({ file, progress, error }: Props) => {
  const isDone = progress >= 100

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
            <div className="text-sm grow">{file.name}</div>
          </div>
          <div className="w-full mt-2">
            {error ? (
              <ErrorProgressBar />
            ) : (
              <ProgressBar progress={progress}></ProgressBar>
            )}
          </div>
        </div>
        {renderStatus()}
      </div>
      <div className="flex items-center justify-between mt-2 text-xs text-gray-70">
        {/* <div>{file.path}</div> */}
        <div className="text-xs text-start text-gray-70 mt-1">
          <CommonTooltip content={file.path}>
            {truncateString(file.path, 48, 24, 24)}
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
