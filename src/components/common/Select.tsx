import React from "react";
import classNames from "classnames";

type Props = {
  items: string[];
  placeholder: string;
  className?: string;
};

export const Select = ({ items, placeholder, className }: Props) => {
  return (
    <select
      className={`select select-bordered w-full bg-white text-black ${className}`}
    >
      <option disabled selected className="text-gray-500">
        {placeholder}
      </option>
      {items.map((item) => (
        <option key={item}>{item}</option>
      ))}
    </select>
  );
};
