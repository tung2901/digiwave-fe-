import { getCategories } from '@/request/category'
import { useSnackBarStore } from '@/store/snackBarStore'
import { Category, CategoryType } from '@/types/category'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import qs from 'qs'
import React, { useEffect, useState } from 'react'
import { DefaultLoading } from '../common/Loading'
import Image from 'next/image'

type Props = {
  type: CategoryType
  onChange?: (value: number) => void
  value?: number
  defaultValue?: number
  placeholder?: string
  error?: string
  readOnly?: boolean
}

export const CategorySelect = ({
  onChange,
  value,
  defaultValue,
  placeholder,
  type,
  error,
  readOnly
}: Props) => {
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const showError = useSnackBarStore((state) => state.error)

  const handleFetchCategories = async () => {
    try {
      setLoading(true)
      const query = qs.stringify({
        filters: {
          type: {
            $eq: type
          },
          isSystem: true,
          parent: {
            $null: true
          }
        },
        populate: ['entries'],
        pagination: {
          pageSize: 1
        }
      })
      const res = await getCategories(query)
      if (res) setCategories(res.data[0].entries)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể lấy danh sách giới tính')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    handleFetchCategories()
  }, [])

  useEffect(() => {
    if (defaultValue) onChange?.(defaultValue)
  }, [defaultValue, onChange])

  return loading || !categories ? (
    <DefaultLoading color="#7988E9" width="24px" height="24px"></DefaultLoading>
  ) : (
    <>
      <Select
        size="small"
        variant="filled"
        placeholder={placeholder}
        fullWidth
        hiddenLabel
        value={value}
        onChange={(e) => onChange?.(e.target.value as number)}
        error={!!error}
        readOnly={readOnly}
        defaultValue={defaultValue}
      >
        {categories.map((category) => (
          <MenuItem key={category.id} value={category.id}>
            {category.name}
          </MenuItem>
        ))}
      </Select>
      {error && (
        <div className="flex items-center gap-x-1.5">
          {' '}
          <Image
            src="/icons/warning-circle.svg"
            alt="warning"
            height={20}
            width={20}
            className="mt-1.5"
          />
          <p className="mt-2 self-start text-sm text-[#DE1135]">{error}</p>{' '}
        </div>
      )}
    </>
  )
}
