import React, { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Plus } from "lucide-react";
// import formFields from "../../data/positionForm.json";

type Props = {
  onClose?: () => void;
  onAdd?: () => void;
  formFields: any;
};

const AddPanel = ({ onAdd, onClose, formFields }: Props) => {
  const [formData, setFormData] = useState({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="drawer w-fit z-50">
      <input id="my-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content">
        <label
          htmlFor="my-drawer"
          className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
        >
          <Plus width={20} height={20} color="#fff" />
          <span className="text-sm text-gray-0 font-medium">Thêm mới</span>
        </label>
      </div>
      <div className="drawer-side z-50">
        <label
          htmlFor="my-drawer"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <form onSubmit={handleSubmit} className="h-full bg-white">
          <div className="text-displaySm text-gray-950 px-8 mt-8">
            {formFields.title}
          </div>
          <hr className="border border-gray-200 mt-8" />
          <div>
            {formFields.fields.map((field: any, index: any) => (
              <div
                key={index}
                className={`form-group flex flex-col mt-6 px-8 ${
                  index === formFields.fields.length - 1 ? "h-[226px]" : ""
                }`}
              >
                <label
                  className="text-sm text-gray-900 mb-2"
                  htmlFor={field.name}
                >
                  {field.label}
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  id={field.name}
                  onChange={handleInputChange}
                  required
                  className="border rounded border-gray-200 h-10 px-4 grow text-black"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center ml-8 mt-[180px]">
            <div
              className="text-gray-950 w-[70px] h-[40px] flex items-center justify-center border border-gray-300 rounded cursor-pointer"
              onClick={onClose}
            >
              Thoát
            </div>
            <div className="w-[125px] mx-8" onClick={onAdd}>
              <Button className="flex items-center gap-1">
                <Plus width={20} height={20} />
                <span className="text-sm text-gray-0">Thêm mới</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPanel;
