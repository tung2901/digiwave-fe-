export type CategoryUpdateBody = {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
};

export type CatagoryRes = {
  id: string;
  code: string;
  name: string;
  description: string;
  status: boolean;
  type: string;
};

export type CategoryAddBody = {
  code: string;
  name: string;
  isActive: boolean;
  description?: string;
  type?: string;
  isSystem?: boolean;
  parent?: number;
  projects?: number[];
};

export type UserUpdateBody = {
  id: string;
  data: {
    username: string;
    email: string;
    blocked: boolean;
  };
};

export type Category = {
  id: number;
  code: string;
  description: string;
  name: string;
  isActive: boolean;
  isSystem: boolean;
  type: string;
  updatedAt: string;
  createdAt: string;
  parent: Category;
  entries: Category[];
};

export enum CategoryType {
  ACTIVITY_FIELD = "activity-field",
  ARCHIVE_TYPE = "archive-type",
  AREA_LEVEL = "area-level",
  CONFIDENTIAL_LEVEL = "confidential-level",
  COPY_TYPE = "copy-type",
  DATA_CARRIER = "data-carrier",
  DEPARTMENT = "department",
  EXTRACTION_GROUP = "extraction-group",
  EXTRACTION_PURPOSE = "extraction-purpose",
  FILE_TYPE = "file-type",
  FILE_TYPE_NAME = "file-type-name",
  FILM_TYPE = "film-type",
  GENDER = "gender",
  IMAGE_ACCURACY = "image-accuracy",
  IMAGE_TYPE = "image-type",
  ISSUER = "issuer",
  LANGUAGE = "language",
  MAIN_DOCUMENT = "main-document",
  PHYSICAL_CONDITION = "physical-condition",
  POSITION = "position",
  RECORD_TYPE = "record-type",
  SIGNATORY = "signatory",
  SPECIAL_VALUE = "special-value",
  RELIABILITY = "reliability",
  STORAGE_DURATION = "storage-duration",
  SUBMITTER = "submitter",
  TAPE_TYPE = "tape-type",
}

export type CategoryMetadata = {
  code: string;
  value: string;
};

export type CategoryCreateNew = {
  code: string;
  name: string;
  data: CategoryMetadata[];
};

export type CategoryForm = {
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  type: string;
};
