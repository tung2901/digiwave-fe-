import React, { useEffect, useState } from "react";
import { InputField } from "@/components/common/InputField";
import { CategoryAutocomplete } from "@/components/common/CategoryAutocomplete";
import { FORM_FIELD_TYPE } from "@/const/formField";

type Props = {
  configKey: string;
  type: string;
  title: string;
  initValue?: any;
  isHasSelectItem: boolean;
  hasDefaultValue?: boolean;
  selectItemId?: string;
  isSystem?: boolean;
  onChange?: (key: string, value: string) => void;
  onChangeSelect?: (key: string, selectItem: string) => void;
  onChangeDefault?: (key: string, value: string) => void;
};

export const CommonForm = ({
  configKey,
  type,
  title,
  isHasSelectItem,
  selectItemId,
  hasDefaultValue = false,
  isSystem,
  onChange,
  onChangeSelect,
  onChangeDefault,
  initValue,
}: Props) => {
  const [value, setValue] = useState<string>(title);
  const [selectItem, setSelectItem] = useState<string>(selectItemId || "");
  const [defaultValue, setDefaultValue] = useState(initValue);

  const handleOnChange = (newValue: string) => {
    setValue(newValue);
    onChange?.(configKey, newValue);
  };

  const handleOnChangeDefault = (newValue: string) => {
    setDefaultValue(newValue);
    onChangeDefault?.(configKey, newValue);
  };

  const handleOnSelect = (newValue: string) => {
    setSelectItem(newValue);
    onChangeSelect?.(configKey, newValue);
  };

  useEffect(() => {
    if (selectItemId) setSelectItem(selectItemId);
  }, [selectItemId]);

  return (
    <div className="flex flex-col gap-y-4 p-4">
      <div className="grid grid-cols-3 items-center">
        <span className="col-span-1">Tiêu đề</span>
        <div className="col-span-2">
          <InputField
            placeholder="Nhập tên tiêu đề"
            value={value}
            onChange={handleOnChange}
          />
        </div>
      </div>
      {hasDefaultValue && !isHasSelectItem && (
        <div className="grid grid-cols-3 items-center">
          <span className="col-span-1">Giá trị mặc định</span>
          <div className="col-span-2">
            <InputField
              placeholder="Không nhập nếu không cần"
              value={defaultValue || ""}
              onChange={handleOnChangeDefault}
              type={type === FORM_FIELD_TYPE.NUMBER ? "number" : "text"}
            />
          </div>
        </div>
      )}
      {isHasSelectItem && (
        <div className="grid grid-cols-3 items-start">
          <span className="col-span-1 pt-2.5">Nguồn dữ liệu</span>
          <div className="col-span-2">
            {/* <InputField
              placeholder="Lựa chọn nguồn"
              value=""
              onChange={onChangeSelect || (() => {})}
              disabled
            /> */}
            <CategoryAutocomplete
              type={type}
              currentValue={selectItem}
              onChange={handleOnSelect}
              needDefault={hasDefaultValue && isHasSelectItem}
              onChangeDefault={handleOnChangeDefault}
              initValue={initValue}
              isSystem={isSystem}
            />
          </div>
        </div>
      )}
    </div>
  );
};
