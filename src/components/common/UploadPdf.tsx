import React, { useState, useRef, useMemo } from "react";
import { Button } from "./Button";
import { BACKEND_BASE_URL } from "@/const/url";
import { Upload, X } from "lucide-react";

type Props = {
  selectedFile?: File | null;
  filePath?: string;
  onChange?: (file: File | null) => void;
  readOnly?: boolean;
};

export const UploadPdf = ({
  selectedFile,
  filePath,
  onChange,
  readOnly,
}: Props) => {
  const [file, setFile] = useState<File | null>(selectedFile || null);
  const [fileName, setFileName] = useState(selectedFile?.name || "");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 2 * 1024 * 1024) {
        // 2 MB
        setErrorMessage("File quá lớn, vui lòng chọn file nhỏ hơn 2MB.");
      } else if (selectedFile.type !== "application/pdf") {
        setErrorMessage("Chỉ hỗ trợ file PDF.");
      } else {
        setFile(selectedFile);
        setFileName(selectedFile.name);
        setErrorMessage("");
        onChange?.(selectedFile);
      }
    }
  };

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleResetFile = () => {
    fileInputRef.current!.value = "";
    setFile(null);
    setFileName("");
    onChange?.(null);
  };

  const fileUrl = useMemo(() => {
    if (file) return URL.createObjectURL(file);
    if (filePath) {
      return `${BACKEND_BASE_URL}${filePath}`;
    }
    return "";
  }, [file, filePath]);

  return (
    <form className="flex items-center">
      <div className="grow">
        {/* {(file || filePath) && (
          <div>
            <embed
              src={fileUrl}
              type="application/pdf"
              style={{
                width: "100%",
                height: "500px",
                borderRadius: "8px",
              }}
            />
            <div className="text-sm text-gray-100 mt-4 font-medium">
              Tệp PDF
            </div>
          </div>
        )} */}
        <div className="flex items-center justify-between p-2 bg-gray-5 border-b border-gray-20 text-sm h-10">
          {file ? (
            <p className="text-gray-100">{fileName}</p>
          ) : (
            <p className="text-gray-50">Chọn file</p>
          )}
          {!readOnly && file && (
            <X size={16} className="cursor-pointer" onClick={handleResetFile} />
          )}
        </div>
      </div>
      {!readOnly && (
        <div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Button
              className="bg-blue-50 px-4 py-2 text-white flex items-center gap-1"
              type="button"
              onClick={handleChooseFile}
            >
              <div className="flex gap-x-2 items-center">
                <Upload size={16} />
                Tải lên
              </div>
            </Button>
            <input
              type="file"
              id="upload"
              ref={fileInputRef}
              accept="application/pdf"
              style={{ display: "none" }}
              onChange={handleChange}
            />
          </div>
          {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
        </div>
      )}
    </form>
  );
};
