// src/UploadFolder.js
import React, { useState } from "react";
import { Button } from "./Button";

export const Upload = () => {
  const [files, setFiles] = useState<File[]>([]);

  const handleFolderUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(event.target.files || []);
    setFiles(uploadedFiles);
  };

  return (
    <div>
      <input
        type="file"
        multiple
        onChange={handleFolderUpload}
        style={{ display: "none" }}
        ref={(input) => {
          if (input) {
            input.webkitdirectory = true;
          }
        }}
      />
      <button
        onClick={() =>
          (
            document.querySelector('input[type="file"]') as HTMLInputElement
          )?.click()
        }
      >
        Upload Folder
      </button>
      <Button>Upload Folder</Button>
      <ul>
        {files.map((file, index) => (
          <li key={index}>{file.webkitRelativePath}</li>
        ))}
      </ul>
    </div>
  );
};
