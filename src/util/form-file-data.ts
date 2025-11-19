import { FormFile, FormFileDataType } from "@/types/form";
import { get } from "lodash";

export const verifyFormConfigDatas = (
  configDatas: Partial<{ id: number; configure: number; value: string }>[],
  formFile?: FormFile,
  formFileData?: FormFileDataType
) => {
  if (!formFile && !formFileData) {
    return false;
  }

  const formCheck = formFile ? "formFile" : "formFileData";
  for (const data of configDatas) {
    let isRequire;
    if (formCheck === "formFile") {
      const config = get(formFile, "configures", []).find(
        (configure) => configure.id === data.configure
      );
      isRequire = get(config, "isRequire", false);
    } else {
      const config = get(formFileData, "formConfigureDatas", []).find(
        (configureData) =>
          get(configureData, "configure.id", 0) === data.configure
      );
      isRequire = get(config, "configure.isRequire", false);
    }

    if (!isRequire) {
      continue;
    } else {
      if (isEmptyValue(data.value)) {
        return false;
      }
    }
  }
  return true;
};

const isEmptyValue = (value: any) => {
  if (!value || value === "" || (Array.isArray(value) && value.length <= 0))
    return true;
  return false;
};
