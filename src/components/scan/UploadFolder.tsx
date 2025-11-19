import React, { useState } from "react";
import { X } from "lucide-react";
import { Upload } from "../common/Upload";

function UploadFolder() {
  const [showUploadFolder, setShowUploadFolder] = useState(false);
  const handleUpload = () => {
    setShowUploadFolder(!showUploadFolder);
  };
  return (
    <div className="w-[90vw] h-[90vh] bg-white absolute top-6 left-1/2 -translate-x-1/2 p-4">
      <div className="flex justify-between items-center">
        <h1>Tải thư mục lên</h1>
        <button>
          <X size={16} color="black" />
        </button>
      </div>
      <hr className="border" />
      <div className="border border-gray-20 rounded-md">
        <Upload />
      </div>
    </div>
  );
}

export default UploadFolder;
