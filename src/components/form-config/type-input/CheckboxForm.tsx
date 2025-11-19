import { CategoryCheckbox } from '@/components/category-management/CategoryCheckbox'
import { getCategories } from '@/request/category'
import { Category } from '@/types/category'
import { get } from 'lodash'
import qs from 'qs'
import React, { useEffect, useState } from 'react'

type Props = {
  configure: any
  defaultValue?: { id: number; name: string }[]
}

export const CheckboxForm = ({ configure }: Props) => {
  const [category, setCategory] = useState<Category>()
  const fetchCategories = async () => {
    const query = qs.stringify({
      filters: {
        id: { $eq: get(configure, 'dataSource', 0) }
      },
      populate: ['entries']
    })
    const res = await getCategories(query)
    if (res) {
      setCategory(res.data[0])
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [configure])

  return (
    <div className="flex flex-col gap-2">
      <span className="">{get(configure, 'title', '')}</span>
      <div className="h-fit overflow-y-auto flex justify-start">
        <CategoryCheckbox
          entries={get(category, 'entries', [{ id: 0, name: '' }])}
          readOnly={true}
        />
      </div>
    </div>
  )
}
