import { CategoryRadio } from '@/components/category-management/CategoryRadio'
import { localStorageHelper } from '@/util/local-storage'
import { PROJECT_ID_KEY } from '@/const/project'
import { get } from 'lodash'
import React, { useEffect, useState } from 'react'
import qs from 'qs'
import { getCategories } from '@/request/category'
import { Category } from '@/types/category'

type Props = {
  configure: any
}

export const RadioForm = ({ configure }: Props) => {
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
        <CategoryRadio
          entries={get(category, 'entries', [{ id: 0, name: '' }])}
          readOnly={true}
        />
      </div>
    </div>
  )
}
