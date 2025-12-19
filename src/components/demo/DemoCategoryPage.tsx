import React, { useState } from "react";
import { CategoryTable } from "../category-config/CategoryTable";
import { Button } from "../common/Button";
import { Input } from "../common/Input";

const initialData = [
  { id: 1, name: "Category A", description: "Mô tả A" },
  { id: 2, name: "Category B", description: "Mô tả B" },
];

export default function DemoCategoryPage() {
  const [data, setData] = useState(initialData);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const columns = [
    {
      header: "Tên danh mục",
      accessorKey: "name",
      cell: ({ row }: any) => <span>{row.original.name}</span>,
    },
    {
      header: "Mô tả",
      accessorKey: "description",
      cell: ({ row }: any) => <span>{row.original.description}</span>,
    },
  ];

  const handleAdd = () => {
    if (!name) return;
    setData((prev) => {
        console.log(prev)
        return [
            ...prev,
        { id: Date.now(), name, description },
    ];
    })
    setName("");
    setDescription("");
  };

  return (
    <div className="p-6">
      <div className="mb-4 flex gap-4">
        <Input 
          type="text"
          value={name}
          onChange={setName}          
          placeholder="Tên danh mục"
        />
        <Input
          type="text"
          value={description}
          onChange={setDescription}
          placeholder="Mô tả"
        />
        <Button onClick={handleAdd}>Thêm</Button>
      </div>

      <CategoryTable
        data={data}
        columns={columns}
        enableIndexColumn
      />
    </div>
  );
}
