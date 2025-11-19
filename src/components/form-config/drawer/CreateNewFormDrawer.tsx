import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CirclePlus,
  CircleX,
  GripVertical,
  Plus,
  SquarePen,
  TextCursorInput,
  X
} from 'lucide-react'
import { useScanStore } from '@/store/scan/scanStore'
import { Divider } from '@mui/material'
import { Button } from '@/components/common/Button'
import { CommonForm } from '../type-input/CommonForm'
import { useSnackBarStore } from '@/store/snackBarStore'
import { InputField } from '@/components/common/InputField'
import classNames from 'classnames'
import { SingleForm } from '../type-input/SingleForm'
import { LongForm } from '../type-input/LongForm'
import { SinglePickListForm } from '../type-input/SinglePickListForm'
import { MultiPickListForm } from '../type-input/MultiPickListForm'
import { TimeForm } from '../type-input/TimeForm'
import { NumberForm } from '../type-input/NumberForm'
import { AttachmentsForm } from '../type-input/AttachmentsForm'
import { FormField, FormFileConfigure, FormFile } from '@/types/form'
import { assign, cloneDeep, get, last, omit, set } from 'lodash'
import { FORM_FIELD_TYPE } from '@/const/formField'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { Reorder, useDragControls } from 'framer-motion'
import { Switch } from '@/components/ui/switch'
import { RadioForm } from '../type-input/RadioForm'
import { CheckboxForm } from '../type-input/CheckboxForm'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { FORM_FILE_TYPE } from '@/const/form-file'

const TABS = {
  EDIT: 'Chỉnh sửa',
  REVIEW: 'Xem lại'
}

type Props = {
  formFields: FormField[]
  formFile?: FormFile
  validFormConfig?: FormFileConfigure[]
  isSystem?: boolean
  onSubmit?: (formData: FormFile) => void
  onEdit?: (formData: FormFile) => void
  onDelete?: (formData: FormFile) => void
}

type OrderConfigureItem = {
  key: string
  configure: Partial<FormFileConfigure>
}

export const CreateNewFormDrawer = ({
  formFile,
  formFields,
  validFormConfig,
  isSystem,
  onSubmit,
  onEdit,
  onDelete
}: Props) => {
  const [currentForm, setCurrentForm] = useState<FormFile>()
  const [setDrawer] = useScanStore((state) => [state.setDrawer])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const showConfim = useConfirmModalStore((state) => state.show)
  const [activeTab, setActiveTab] = useState(TABS.EDIT)
  const [isEditing, setIsEditing] = useState(false)

  // form file
  const [formData, setFormData] = useState<FormFile>({
    id: get(currentForm, 'id'),
    name: '',
    code: '',
    inputType: '',
    isCover: false,
    isIndex: false,
    configures: []
  })

  const [formConfigureComponents, setFormConfigureComponents] = useState<
    Record<string, FormFileConfigure>
  >({})

  const [orderItems, setOrderItems] = useState<OrderConfigureItem[]>([])

  const [nextKey, setNextKey] = useState('1')
  const dragControls = useDragControls()

  const classCommon = 'flex gap-1 items-center px-2 text-gray-70 cursor-pointer'
  const isActive = 'bg-white text-black'

  const orderedComponents = useMemo(() => {
    if (!formConfigureComponents) return []
    const components = Object.values(formConfigureComponents)
    return components.sort((a, b) => a.order - b.order)
  }, [formConfigureComponents])

  const handleClickTab = (tab: string) => {
    setActiveTab(tab)
  }

  const handleClose = () => {
    setDrawer(false)
    setFormData({
      id: get(currentForm, 'id'),
      name: '',
      code: '',
      inputType: '',
      isCover: false,
      isIndex: false,
      configures: []
    })
    setOrderItems([])
    setFormConfigureComponents({})
  }

  const handleChangeOrder = (values: any) => {
    setOrderItems(values)
    const orderedItems = values.reduce(
      (
        acc: any,
        { key, configure }: { key: string; configure: any },
        index: any
      ) => {
        acc[key] = configure
        acc[key].order = index
        return acc
      },
      {} as Record<string, FormFileConfigure>
    )
    setFormConfigureComponents(orderedItems)
    handleUpdateCurrentForm(formData, orderedItems)
  }

  const handleOnClickSubmit = async () => {
    if (!currentForm) return
    const result = onSubmit?.(currentForm)
    result && handleClose()
  }

  const handleOnClickEdit = async () => {
    if (!currentForm) return
    const result = onEdit?.(currentForm)
    result && handleClose()
  }

  const handleOnClickDelete = () => {
    showConfim({
      title: 'Xác nhận',
      content: 'Bạn có chắc chắn muốn xoá biểu mẫu này không?',
      beforeConfirm: handleConfirmDelete
    })
  }

  const handleConfirmDelete = async () => {
    if (!currentForm) return
    const result = onDelete?.(currentForm)
    result && handleClose()
  }

  const handleUpdateCurrentForm = (
    formData: FormFile,
    formConfigureComponents: Record<string, FormFileConfigure>
  ) => {
    const body: FormFile = {
      id: Number(get(formData, 'id')),
      name: formData.name,
      code: formData.code,
      inputType: formData.inputType,
      isCover: formData.isCover,
      isIndex: formData.isIndex,
      configures: Object.values(formConfigureComponents).map((component) => ({
        id: get(component, 'id'),
        title: get(component, 'title', ''),
        isRequire: get(component, 'isRequire', false),
        field: get(component, 'field'),
        order: get(component, 'order'),
        dataSource: get(component, 'dataSource'),
        defaultValue: get(component, 'defaultValue')
      }))
    }
    setCurrentForm((prev) => {
      return { ...prev, ...body, configures: body.configures }
    })
  }

  const handleAddConfigure = (formField: FormField) => {
    if (activeTab === TABS.REVIEW) return
    const newConfigureComponent = {
      field: formField,
      isRequire: false,
      title: '',
      order: Number(nextKey),
      dataSource: undefined
    }
    const newConfigureComponents: Record<string, FormFileConfigure> = {
      ...formConfigureComponents,
      [nextKey]: newConfigureComponent
    }

    setFormConfigureComponents(newConfigureComponents)
    handleSyncOrderItems(newConfigureComponents)
    setNextKey((prev) => (Number(prev) + 1).toString())
    handleUpdateCurrentForm(formData, formConfigureComponents)
  }

  const handleRemoveInput = (key: string) => {
    const newConfigureComponents = { ...omit(formConfigureComponents, [key]) }
    setFormConfigureComponents(newConfigureComponents)
    handleSyncOrderItems(newConfigureComponents)
    handleUpdateCurrentForm(formData, newConfigureComponents)
  }

  const handleSyncOrderItems = (data: Record<string, FormFileConfigure>) => {
    const orderConfigures = Object.entries(data)
      .sort((a, b) => get(a, '[1].order', 0) - get(b, '[1].order', 0))
      .map(
        ([key, configure]) =>
          ({
            key,
            configure
          } as OrderConfigureItem)
      )
    setOrderItems(orderConfigures)
  }

  const handleToggleConfigureRequire = (key: string, value: boolean) => {
    const newConfigureComponents = {
      ...formConfigureComponents,
      [key]: {
        ...formConfigureComponents[key],
        isRequire: value
      }
    }
    setFormConfigureComponents(newConfigureComponents)
    handleSyncOrderItems(newConfigureComponents)
    handleUpdateCurrentForm(formData, newConfigureComponents)
  }

  const handleChangeConfigureTitle = (key: string, newValue: string) => {
    const newConfigureComponents = {
      ...formConfigureComponents,
      [key]: {
        ...formConfigureComponents[key],
        title: newValue
      }
    }
    setFormConfigureComponents(newConfigureComponents)
    handleSyncOrderItems(newConfigureComponents)
    handleUpdateCurrentForm(formData, newConfigureComponents)
  }

  const handleChangeSelect = (key: string, newSelectItem: string) => {
    if (!newSelectItem) return
    const newConfigureComponents = {
      ...formConfigureComponents,
      [key]: {
        ...formConfigureComponents[key],
        dataSource: Number(newSelectItem)
      }
    }
    setFormConfigureComponents(newConfigureComponents)
    handleSyncOrderItems(newConfigureComponents)
    handleUpdateCurrentForm(formData, newConfigureComponents)
  }

  const handleChangeDefaultValue = (key: string, newValue: any) => {
    const newConfigureComponents = {
      ...formConfigureComponents,
      [key]: {
        ...formConfigureComponents[key],
        defaultValue: newValue
      }
    }
    setFormConfigureComponents(newConfigureComponents)
    handleSyncOrderItems(newConfigureComponents)
    handleUpdateCurrentForm(formData, newConfigureComponents)
  }

  const handleChangeFormData = (key: string, value: string | boolean) => {
    const newFormData = { ...formData, [key]: value }
    setFormData(newFormData)
    handleUpdateCurrentForm(newFormData, formConfigureComponents)
  }

  const renderComponent = (configure: Partial<FormFileConfigure>) => {
    switch (
      get(configure, 'field.dataType', FORM_FIELD_TYPE.TEXT) as FORM_FIELD_TYPE
    ) {
      case FORM_FIELD_TYPE.TEXT:
        return (
          <SingleForm
            key={configure.id}
            title={configure.title}
            initValue={configure.defaultValue}
          />
        )
      case FORM_FIELD_TYPE.LONG_TEXT:
        return (
          <LongForm
            key={configure.id}
            title={configure.title}
            initValue={configure.defaultValue}
          />
        )
      case FORM_FIELD_TYPE.SELECT:
        return (
          <SinglePickListForm
            key={configure.id}
            value={get(configure, 'title', '')}
          />
        )
      case FORM_FIELD_TYPE.MULTI_SELECT:
        return <MultiPickListForm key={configure.id} value={configure.title} />
      case FORM_FIELD_TYPE.DATETIME:
        return <TimeForm key={configure.id} value={configure.title} />
      case FORM_FIELD_TYPE.RADIO:
        return <RadioForm configure={configure} />
      case FORM_FIELD_TYPE.CHECKBOX:
        return <CheckboxForm configure={configure} />
      case FORM_FIELD_TYPE.NUMBER:
        return (
          <NumberForm
            key={configure.id}
            title={configure.title}
            initValue={configure.defaultValue}
          />
        )
      // case FORM_FIELD_TYPE.ATTACHMENT:
      //   return <AttachmentsForm key={configure.id} value={configure.title} />
      default:
        return null
    }
  }

  useEffect(() => {
    if (formFile) {
      setCurrentForm(formFile)
      setIsEditing(true)

      setFormData({
        id: formFile.id,
        name: formFile.name,
        code: formFile.code,
        inputType: formFile.inputType,
        isCover: formFile.isCover,
        isIndex: formFile.isIndex,
        configures: formFile.configures
      })
      let data = {}
      const configures = cloneDeep(formFile.configures)
      if (configures) {
        configures.map((config) => {
          assign(data, {
            [`${config.id}`]: {
              id: config.id,
              field: config.field,
              isRequire: config.isRequire,
              title: config.title,
              order: config.order,
              defaultValue: config.defaultValue,
              dataSource: get(config, 'dataSource.id')
            }
          })
        })
        setFormConfigureComponents(data)
        const orderConfigures = Object.entries(data)
          .sort((a, b) => get(a, '[1].order', 0) - get(b, '[1].order', 0))
          .map(
            ([key, configure]) =>
              ({
                key,
                configure
              } as OrderConfigureItem)
          )
        setOrderItems(orderConfigures)
        const newNextKey = configures.reduce((acc, config) => {
          if (!config || !config.id) return acc
          return config.id > acc ? config.id : acc
        }, 1)
        setNextKey((newNextKey + 1).toString())
      }
    } else {
      setFormData({
        id: 0,
        name: '',
        code: '',
        inputType: '',
        isCover: false,
        isIndex: false,
        configures: !validFormConfig ? [] : validFormConfig,
        dataSource: undefined
      })
      if (validFormConfig && validFormConfig.length > 0) {
        const configures = cloneDeep(validFormConfig)
        let data = {}
        if (configures) {
          configures.map((config, index) => {
            assign(data, {
              [`${(index + 1).toString()}`]: {
                id: config.id,
                field: config.field,
                isRequire: config.isRequire,
                title: config.title,
                defaultValue: config.defaultValue,
                dataSource: undefined
              }
            })
          })
          setFormConfigureComponents(data)
          const orderConfigures = Object.entries(data).map(
            ([key, configure]) =>
              ({
                key,
                configure
              } as OrderConfigureItem)
          )
          setOrderItems(orderConfigures)
          setCurrentForm({
            id: 0,
            name: '',
            code: '',
            inputType: '',
            isCover: false,
            isIndex: false,
            configures: !validFormConfig ? [] : validFormConfig,
            dataSource: undefined
          })
          setNextKey((validFormConfig.length ?? 0).toString())
        }
      } else {
        setOrderItems([])
        setFormConfigureComponents({})
        setCurrentForm(undefined)
        setIsEditing(false)
      }
    }
  }, [formFile, validFormConfig])

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-col w-[848px] bg-white h-full">
        <div className="p-5">
          <div className="flex items-center">
            <div className="grow text-xl font-medium">
              {isEditing ? 'Cập nhật biểu mẫu' : 'Tạo biểu mẫu mới'}
            </div>
            <X
              size={16}
              strokeWidth={3}
              className="cursor-pointer"
              onClick={handleClose}
            />
          </div>
        </div>
        <Divider />

        <div className="grid grid-cols-6 !h-[calc(100%-70px-74px)] overflow-y-auto">
          <div className="col-span-2 border-r border-gray-20 bg-gray-5 !h-[calc(100vh-70px-74px)]">
            <div className="p-5 text-gray-100">Trường thông tin</div>
            <div className="px-5 pb-5 flex flex-col gap-2">
              {formFields
                .filter((item) => item.dataType !== FORM_FIELD_TYPE.ATTACHMENT)
                .map((item) => (
                  <div
                    className="flex items-center p-3 shadow-sm justify-between bg-white"
                    key={item.id}
                  >
                    <div>{item.name}</div>
                    <CirclePlus
                      className="cursor-pointer"
                      size={16}
                      color="#5A69CC"
                      onClick={() => handleAddConfigure(item)}
                    />
                  </div>
                ))}
            </div>
          </div>
          <div className="col-span-4 !h-[calc(100vh-70px-74px)] !overflow-y-hidden">
            <div className="flex justify-center mt-4">
              <div className="flex gap-2 bg-gray-10 p-2 w-fit">
                <div
                  className={classNames(classCommon, {
                    [isActive]: activeTab === TABS.EDIT
                  })}
                  onClick={() => handleClickTab(TABS.EDIT)}
                >
                  <SquarePen size={16} />
                  <div>Chỉnh sửa</div>
                </div>
                <div
                  className={classNames(classCommon, {
                    [isActive]: activeTab === TABS.REVIEW
                  })}
                  onClick={() => handleClickTab(TABS.REVIEW)}
                >
                  <TextCursorInput size={16} />
                  <div>Xem lại</div>
                </div>
              </div>
            </div>
            {activeTab === TABS.EDIT && (
              <div className="p-8 overflow-y-auto w-full !h-[calc(100%-36px-16px)]">
                <div className="mb-3 flex flex-col gap-y-2">
                  <div className="text-lg">Loại biểu mẫu</div>
                  {/* <Switch
                    checked={formData.isCover}
                    onCheckedChange={(value: boolean) => {
                      handleChangeFormData('isCover', value)
                    }}
                  /> */}
                  <RadioGroup
                    value={
                      formData.isCover === true
                        ? FORM_FILE_TYPE.COVER
                        : formData.isIndex === true
                        ? FORM_FILE_TYPE.INDEX
                        : FORM_FILE_TYPE.DEFAULT
                    }
                    onValueChange={(selectedValue) => {
                      switch (selectedValue) {
                        case FORM_FILE_TYPE.COVER: {
                          const newFormData = {
                            ...formData,
                            isCover: true,
                            isIndex: false
                          }
                          setFormData(newFormData)
                          handleUpdateCurrentForm(
                            newFormData,
                            formConfigureComponents
                          )
                          break
                        }
                        case FORM_FILE_TYPE.INDEX: {
                          const newFormData = {
                            ...formData,
                            isCover: false,
                            isIndex: true
                          }
                          setFormData(newFormData)
                          handleUpdateCurrentForm(
                            newFormData,
                            formConfigureComponents
                          )
                          break
                        }
                        default: {
                          const newFormData = {
                            ...formData,
                            isCover: false,
                            isIndex: false
                          }
                          setFormData(newFormData)
                          handleUpdateCurrentForm(
                            newFormData,
                            formConfigureComponents
                          )
                          break
                        }
                      }
                    }}
                  >
                    <div className="flex gap-x-1.5">
                      <RadioGroupItem value={FORM_FILE_TYPE.DEFAULT} id="r1" />
                      <div>Biểu mẫu thường</div>
                    </div>
                    <div className="flex gap-x-1.5">
                      <RadioGroupItem value={FORM_FILE_TYPE.COVER} id="r2" />
                      <div>Biểu mẫu bìa</div>
                    </div>
                    <div className="flex gap-x-1.5">
                      <RadioGroupItem value={FORM_FILE_TYPE.INDEX} id="r3" />
                      <div>Biểu mẫu mục lục</div>
                    </div>
                  </RadioGroup>
                </div>
                <InputField
                  placeholder="Tiêu đề biểu mẫu"
                  value={formData.name}
                  onChange={(value: string) =>
                    handleChangeFormData('name', value)
                  }
                />
                <div className="grid grid-cols-2 gap-4 my-4">
                  <InputField
                    placeholder="Mã biểu mẫu"
                    value={formData.code}
                    onChange={(value: string) =>
                      handleChangeFormData('code', value)
                    }
                  />
                  <InputField
                    placeholder="Kiểu mẫu nhập"
                    value={formData.inputType}
                    onChange={(value: string) =>
                      handleChangeFormData('inputType', value)
                    }
                  />
                </div>
                <Reorder.Group
                  values={orderItems}
                  axis="y"
                  onReorder={(values) => handleChangeOrder(values)}
                  as="div"
                >
                  {/* {orderItems.map((item) => renderConfigureItem(item))} */}
                  {orderItems.map((orderItem: OrderConfigureItem) => {
                    {
                      const configure = orderItem.configure
                      const key = orderItem.key
                      const isHasSelectItem =
                        get(configure, 'field.dataType', '') ===
                          FORM_FIELD_TYPE.SELECT ||
                        get(configure, 'field.dataType', '') ===
                          FORM_FIELD_TYPE.MULTI_SELECT ||
                        get(configure, 'field.dataType', '') ===
                          FORM_FIELD_TYPE.CHECKBOX ||
                        get(configure, 'field.dataType', '') ===
                          FORM_FIELD_TYPE.RADIO
                      const hasDefaultValue =
                        get(configure, 'field.dataType', '') !==
                        FORM_FIELD_TYPE.DATETIME
                      // && get(configure, 'field.dataType', '') !==
                      // FORM_FIELD_TYPE.ATTACHMENT

                      return (
                        <Reorder.Item
                          as="div"
                          key={key}
                          value={orderItem}
                          className="reorder-handle cursor-grab"
                        >
                          <div className="mb-4 border border-[#e1e2e5] bg-white">
                            <div className="flex justify-between p-4 bg-gray-5">
                              <div className="flex gap-4 items-center">
                                <GripVertical
                                  color="#98A2B3"
                                  size={16}
                                  className="reorder-handle cursor-grab"
                                />
                                <div className="flex gap-x-1.5 items-center">
                                  <TextCursorInput color="#7D7D80" size={20} />
                                  <span className="text-gray-80">
                                    {get(configure, 'field.name', '')}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-4">
                                <div className="flex items-center gap-1.5">
                                  <Switch
                                    checked={configure.isRequire}
                                    onCheckedChange={(value: boolean) => {
                                      handleToggleConfigureRequire(key, value)
                                    }}
                                    // onCheckedChange={() => handleToggleConfigureRequire(key)}
                                  />
                                  <span className="text-gray-100">
                                    Bắt buộc
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <CircleX
                                    size={20}
                                    color="#7D7D80"
                                    className="cursor-pointer"
                                    onClick={() => handleRemoveInput(key)}
                                  />
                                  <span className="text-gray-100">
                                    Xoá khỏi biểu mẫu
                                  </span>
                                </div>
                              </div>
                            </div>
                            <CommonForm
                              configKey={key}
                              title={get(configure, 'title', '')}
                              selectItemId={get(
                                configure,
                                'dataSource',
                                ''
                              ).toString()}
                              isHasSelectItem={isHasSelectItem}
                              hasDefaultValue={hasDefaultValue}
                              initValue={get(configure, 'defaultValue', '')}
                              type={get(configure, 'field.dataType', '')}
                              isSystem={isSystem}
                              onChange={handleChangeConfigureTitle}
                              onChangeSelect={handleChangeSelect}
                              onChangeDefault={handleChangeDefaultValue}
                            />
                          </div>
                        </Reorder.Item>
                      )
                    }
                  })}
                </Reorder.Group>
              </div>
            )}
            {activeTab === TABS.REVIEW && (
              <div className="overflow-hidden w-full !h-[calc(100%-36px-16px)] flex flex-col">
                <div className="p-4">
                  <div className="flex flex-col gap-1">
                    <span>Tiêu đề biểu mẫu</span>
                    <InputField
                      placeholder="Tiêu đề biểu mẫu"
                      value={formData.name}
                      onChange={() => {}}
                      disabled
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 my-4">
                    <div className="flex flex-col gap-1">
                      <span>Mã biểu mẫu</span>
                      <InputField
                        placeholder="Mã biểu mẫu"
                        value={formData.code}
                        onChange={() => {}}
                        disabled
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span>Kiểu mẫu nhập</span>
                      <InputField
                        placeholder="Kiểu mẫu nhập"
                        value={formData.inputType}
                        onChange={() => {}}
                        disabled
                      />
                    </div>
                  </div>
                </div>
                <div className="grow p-4 overflow-y-auto flex flex-col gap-4">
                  {orderedComponents.map((configure) =>
                    renderComponent(configure)
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-between p-4 border-t border-b border-gray-20">
          <Button onClick={handleClose}>Thoát</Button>
          {!isEditing ? (
            <Button
              backgroundColor="#5A69CC"
              textColor="white"
              onClick={handleOnClickSubmit}
            >
              <Plus size={16} strokeWidth={3} className="mr-2" />
              Tạo biểu mẫu
            </Button>
          ) : (
            <div className="flex gap-x-2">
              <Button
                backgroundColor="#D93E2D"
                textColor="white"
                onClick={handleOnClickDelete}
              >
                Xoá
              </Button>
              <Button
                backgroundColor="#5A69CC"
                textColor="white"
                onClick={handleOnClickEdit}
              >
                Cập nhật biểu mẫu
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
