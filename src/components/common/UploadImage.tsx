import { Upload, UserCircle2, X } from 'lucide-react'
import React, { useState, useRef, useMemo } from 'react'
import { Button } from './Button'
import { BACKEND_BASE_URL } from '@/const/url'

type Props = {
  selectedFile?: File | null
  filePath?: string
  onChange?: (file: any) => void
  readOnly?: boolean
}

export const UploadImage = ({
  selectedFile,
  filePath,
  onChange,
  readOnly
}: Props) => {
  const [file, setFile] = useState<File | null>(selectedFile || null)
  const [fileName, setFileName] = useState(selectedFile?.name || '')
  const [errorMessage, setErrorMessage] = useState('')
  const fileInputRef = useRef(null)

  const handleChange = (e: any) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      if (selectedFile.size > 2 * 1024 * 1024) {
        setErrorMessage('File quá lớn, vui lòng chọn file nhỏ hơn 2MB.')
      } else {
        setFile(selectedFile)
        setFileName(selectedFile.name)
        setErrorMessage('')
        onChange?.(selectedFile)
      }
    }
  }

  const handleChooseFile = () => {
    if (fileInputRef.current) {
      ; (fileInputRef.current as HTMLInputElement).click()
    }
  }

  const handleResetFile = () => {
    if (fileInputRef.current) {
      ; (fileInputRef.current as HTMLInputElement).value = ''
      setFile(null)
      onChange?.(null)
    }
  }

  const handleSubmit = (e: any) => {
    e.preventDefault()
  }

  const fileUrl = useMemo(() => {
    if (file) return URL.createObjectURL(file)
    if (filePath) {
      const imageUrl = `${BACKEND_BASE_URL}${filePath}`
      return imageUrl
    }
    return ''
  }, [file, filePath])

  return (
    <form onSubmit={handleSubmit}>
      <div>
        {file || filePath ? (
          <img
            src={fileUrl}
            alt="Uploaded file preview"
            style={{
              maxWidth: '64px',
              maxHeight: '64px',
              borderRadius: '100px'
            }}
          />
        ) : (
          <UserCircle2 size={64} color="#E1E2E5" />
        )}
        <div className="text-sm text-gray-100 mt-4 font-medium">
          Ảnh đại diện
        </div>
        <label htmlFor="upload" className="text-xs text-gray-70">
          Dung lượng tối đa là 2 MB. Chỉ hỗ trợ file ảnh có đuôi .jpg and .png
        </label>
        <div className="flex items-center justify-between p-2 bg-gray-5 border-b border-gray-20 my-2 text-sm">
          {file ? (
            <p className="text-gray-100">{fileName}</p>
          ) : (
            <p className="text-gray-50">Vui lòng chọn file</p>
          )}
          {!readOnly && file && (
            <X size={16} className="cursor-pointer" onClick={handleResetFile} />
          )}
        </div>
      </div>
      {!readOnly && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button
              className="bg-blue-50 px-4 py-2 text-white flex items-center gap-1 mt-2"
              type="button"
              onClick={handleChooseFile}
            >
              <div className="flex gap-x-2 items-center">
                <Upload size={16} />
                Tải lên
              </div>
            </Button>
            <input
              type="file"
              id="upload"
              ref={fileInputRef}
              accept="image/*"
              max={2 * 1024 * 1024} //2MB
              style={{ display: 'none' }} // Ẩn input[type="file"]
              onChange={handleChange}
            />
          </div>
          {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
        </div>
      )}

      {/* <button type="submit" disabled={!file}>
        Upload
      </button> */}
    </form>
  )
}
