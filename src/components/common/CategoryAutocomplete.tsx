"use client";

import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useMemo, useState } from "react";
import { localStorageHelper } from "@/util/local-storage";
import { PROJECT_ID_KEY } from "@/const/project";
import { getCategories } from "@/request/category";
import qs from "qs";
import { Category } from "@/types/category";
import { FORM_FIELD_TYPE } from "@/const/formField";
import { FancyMultiSelect } from "./FancyMultiSelect";
import { get } from "lodash";

type Props = {
  currentValue: string;
  initValue?: any;
  type: string;
  onChange: (value: string) => void;
  onChangeDefault?: (value: any) => void;
  needDefault?: boolean;
  isSystem?: boolean;
};

export const CategoryAutocomplete = ({
  currentValue,
  onChange,
  initValue,
  type,
  onChangeDefault,
  needDefault = false,
  isSystem,
}: Props) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryEntries, setCategoryEntries] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(currentValue);

  const [defaultValue, setDefaultValue] = useState<Category[]>(initValue);

  const isMultipleSelect =
    type === FORM_FIELD_TYPE.MULTI_SELECT || type === FORM_FIELD_TYPE.CHECKBOX;

  const mappedOptions = useMemo(
    () =>
      categoryEntries.map((option) => ({
        value: option.id.toString(),
        label: option.name,
      })),
    [categoryEntries]
  );

  const fetchCategories = async () => {
    const projectId = localStorageHelper.getItem(PROJECT_ID_KEY) || 1;
    const query = !isSystem
      ? qs.stringify({
          filters: {
            projects: {
              id: { $eq: projectId },
            },
            parent: { $null: true },
          },
          populate: ["entries"],
        })
      : qs.stringify({
          filters: {
            isSystem: { $eq: true },
            parent: { $null: true },
          },
          populate: ["entries"],
        });
    // const query = qs.stringify({
    //   filters: {
    //     $or: [
    //       {
    //         projects: {
    //           id: { $eq: projectId },
    //         },
    //       },
    //       // {
    //       //   $and: [{ isSystem: { $eq: true } }, { parent: { $null: true } }],
    //       // },
    //     ],
    //   },
    //   populate: ["entries"],
    // });
    const res = await getCategories(query);
    if (res) {
      setCategories(res.data);
    }
  };

  const handleOnChangeDefault = (value: any) => {
    const selected = categoryEntries.filter((entry) =>
      value.some((s: any) => get(s, "value") === entry.id.toString())
    );
    setDefaultValue(selected);
    onChangeDefault?.(selected);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    onChange(value);
    const category = categories.find(
      (category) => category.id.toString() === value
    );
    if (category && category.entries) {
      setCategoryEntries(category.entries);
    } else {
      setCategoryEntries([]);
    }
  }, [value, categories]);

  const valueSelect = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-[40px] flex items-center justify-between">
          <div>
            {value
              ? categories.find((category) => category.id.toString() === value)
                  ?.name
              : "Chọn nguồn dữ liệu"}
          </div>
          <ChevronDown size={16} color="#7D7D80" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 bg-white">
        <Command
          filter={(value, search) => {
            if (!search || !value) return 1;
            const category = categories.find(
              (category) => category.id.toString() === value
            );
            if (
              category?.name.toLowerCase().includes(search.toLowerCase()) ||
              category?.code.toLowerCase().includes(search.toLowerCase())
            )
              return 1;
            return 0;
          }}
        >
          <CommandInput placeholder="Tìm kiếm..." />
          <CommandList>
            <CommandEmpty>Không có dữ liệu</CommandEmpty>
            <CommandGroup>
              {categories.map((category) => (
                <CommandItem
                  className="cursor-pointer"
                  key={category.id}
                  value={category.id.toString()}
                  onSelect={(currentValue) => {
                    setValue(currentValue === value ? "" : currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === category.id.toString()
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {category.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );

  const defaultValueSelect = (
    <FancyMultiSelect
      options={mappedOptions}
      onChange={handleOnChangeDefault}
      isMultiSelect={isMultipleSelect}
      defaultValue={
        !defaultValue || !Array.isArray(defaultValue)
          ? []
          : defaultValue.map((entry) => ({
              value: entry.id.toString(),
              label: entry.name,
            }))
      }
    />
  );

  return (
    <div className="flex flex-col gap-y-3">
      {valueSelect}
      {needDefault && defaultValueSelect}
    </div>
  );
};
