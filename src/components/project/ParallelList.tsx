import React, { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import TextField from '@mui/material/TextField'
import { InputAdornment } from '@mui/material'
import { UserItem } from './UserItem'
import { User } from '@/types/user'
import { get } from 'lodash'

type Props = {
  firstLabel: string
  secondLabel: string
  initData: User[]
  addedData: User[]
  clickMoveData?: (id: number) => void
  clickRemoveData?: (id: number) => void
  isMultiple?: boolean
}

export const ParallelList = ({
  firstLabel,
  secondLabel,
  initData,
  addedData,
  clickMoveData,
  clickRemoveData,
  isMultiple = true
}: Props) => {
  const [searchKey, setSearchKey] = useState('')

  const handleClickAdd = (id: number) => {
    clickMoveData && clickMoveData(id)
  }

  const handleClickRemove = (id: number) => {
    clickRemoveData && clickRemoveData(id)
  }

  const filteredUsers = searchKey
    ? initData.filter(
        (user) =>
          get(user, 'username', '').includes(searchKey) ||
          get(user, 'email', '').includes(searchKey)
      )
    : initData

  const isEnableAction = useMemo(() => {
    if (isMultiple) return true
    return addedData.length === 0
  }, [isMultiple, addedData])

  return (
    <div className="h-full flex divide-x items-stretch text-start">
      <div className="grow basis-1 h-full py-4">
        <div className="px-4">
          <div className="font-medium text-sm">{firstLabel}</div>
          <div className="flex flex-col w-full mt-3">
            <TextField
              variant="filled"
              placeholder="Tìm kiếm tài khoản"
              size="small"
              fullWidth
              hiddenLabel
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                classes: {
                  underline: ''
                }
              }}
              value={searchKey}
              onChange={(e) => {
                setSearchKey(e.target.value)
              }}
            />
          </div>
        </div>
        <div className="mt-3 divide-y flex flex-col gap-y-1 overflow-y-auto h-[calc(100%-72px)] px-4">
          {filteredUsers.map((data: any) => (
            <UserItem
              key={data.id}
              user={data}
              onHandleClick={handleClickAdd}
              isAdd
              enableAction={isEnableAction}
            />
          ))}
        </div>
      </div>

      <div className="grow basis-1 h-full py-4">
        <div className="font-medium text-sm px-4">{secondLabel}</div>
        <div className="mt-2 divide-y flex flex-col gap-y-2 h-[calc(100%-28px)] overflow-y-auto px-4">
          {addedData.map((addedData: any) => (
            <UserItem
              key={addedData.id}
              user={addedData}
              onHandleClick={handleClickRemove}
              isAdd={false}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
