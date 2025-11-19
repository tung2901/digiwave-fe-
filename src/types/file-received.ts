import { FileStatus, VerificationStatus } from "./file";
import { User } from "./user";

export type FileReceived = {
  numberOfCoverFiles: number;
  numberOfFiles: number;
};

export type FileReceivedRes = {
  id: number;
  name: string;
  isCover: boolean;
  status: FileStatus;
  verificationScanStatus: VerificationStatus;
  verificationInformationStatus: VerificationStatus;
  userVerification: User;
  size: string;
  createdAt: string;
};
