import {
  DEFAULT_MIN_ONE,
  DEFAULT_MIN_ZERO,
  DEFAULT_NUMBER_CHECK_INFOMATON_ERROR,
  DEFAULT_NUMBER_CHECK_RECEIVED_FILES_INPUT_DATA_ERROR,
  DEFAULT_NUMBER_CHECK_RECEIVED_FILES_SCAN_VERIFICATION_ERROR,
  DEFAULT_NUMBER_CHECK_RECEIVED_FILES_VERIFICATION_INPUT_DATA_ERROR,
  DEFAULT_NUMBER_CHECK_SCAN_ERROR,
  DEFAULT_NUMBER_HOURS_RECALL_INPUT_FILES,
  DEFAULT_REQUIRED_ERROR
} from '@/const/validation'
import { z } from 'zod'

export const MAX_SCAN_VERIFICATION_ATTEMPTS =
  process.env.NEXT_PUBLIC_MAX_SCAN_VERIFICATION_ATTEMPTS
export const MAX_INPUT_VERIFICATION_ATTEMPTS =
  process.env.NEXT_PUBLIC_MAX_INPUT_VERIFICATION_ATTEMPTS
export const MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION =
  process.env.NEXT_PUBLIC_MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION
export const MAX_NUMBER_RECEIVED_FILES_INPUT_DATA =
  process.env.NEXT_PUBLIC_MAX_NUMBER_RECEIVED_FILES_INPUT_DATA
export const MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA =
  process.env.NEXT_PUBLIC_MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA
export const MAX_NUMBER_HOURS_RECALL_INPUT_FILES =
  process.env.NEXT_PUBLIC_NEXT_PUBLIC_MAX_NUMBER_HOURS_RECALL_INPUT_FILES

export const projectConfigSchema = z.object({
  isAdministrativeProject: z.any(),
  numberCheckScan: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(1, DEFAULT_MIN_ONE)
    .lte(
      Number(MAX_SCAN_VERIFICATION_ATTEMPTS),
      `${DEFAULT_NUMBER_CHECK_INFOMATON_ERROR} ${MAX_SCAN_VERIFICATION_ATTEMPTS}`
    ),
  numberCheckInputData: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(1, DEFAULT_MIN_ONE)
    .lte(
      Number(MAX_INPUT_VERIFICATION_ATTEMPTS),
      `${DEFAULT_NUMBER_CHECK_INFOMATON_ERROR} ${MAX_INPUT_VERIFICATION_ATTEMPTS}`
    ),
  maxNumberReceivedScanVerification: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(1, DEFAULT_MIN_ONE)
    .lte(
      Number(MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION),
      `${DEFAULT_NUMBER_CHECK_RECEIVED_FILES_SCAN_VERIFICATION_ERROR} ${MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION}`
    ),
  maxNumberReceivedInputData: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(1, DEFAULT_MIN_ONE)
    .lte(
      Number(MAX_NUMBER_RECEIVED_FILES_INPUT_DATA),
      `${DEFAULT_NUMBER_CHECK_RECEIVED_FILES_INPUT_DATA_ERROR} ${MAX_NUMBER_RECEIVED_FILES_INPUT_DATA}`
    ),
  maxNumberReceivedInputDataVerification: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(1, DEFAULT_MIN_ONE)
    .lte(
      Number(MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA),
      `${DEFAULT_NUMBER_CHECK_RECEIVED_FILES_VERIFICATION_INPUT_DATA_ERROR} ${MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA}`
    ),
  numberHoursRecallInputFiles: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gt(0, DEFAULT_MIN_ZERO)
    .lte(
      Number(MAX_NUMBER_HOURS_RECALL_INPUT_FILES),
      `${DEFAULT_NUMBER_HOURS_RECALL_INPUT_FILES} ${MAX_NUMBER_HOURS_RECALL_INPUT_FILES} (h)`
    ),
  scanAmountOnContract: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gt(0, DEFAULT_MIN_ZERO),
  inputFieldAmountOnContract: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gt(0, DEFAULT_MIN_ZERO)

  // numberCheckScan: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  // // .refine(
  // //   (value) => parseInt(value, 10) <= Number(MAX_SCAN_VERIFICATION_ATTEMPTS),
  // //   {
  // //     message: `${DEFAULT_NUMBER_CHECK_SCAN_ERROR} ${MAX_SCAN_VERIFICATION_ATTEMPTS}`
  // //   }
  // // ),
  // numberCheckInputData: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  // // .refine(
  // //   (value) => parseInt(value, 10) <= Number(MAX_INPUT_VERIFICATION_ATTEMPTS),
  // //   {
  // //     message: `${DEFAULT_NUMBER_CHECK_INFOMATON_ERROR} ${MAX_INPUT_VERIFICATION_ATTEMPTS}`
  // //   }
  // // ),
  // maxNumberReceivedScanVerification: z.string({
  //   required_error: DEFAULT_REQUIRED_ERROR
  // }),
  // // .refine(
  // //   (value) =>
  // //     parseInt(value, 10) <=
  // //     Number(MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION),
  // //   {
  // //     message: `${DEFAULT_NUMBER_CHECK_RECEIVED_FILES_SCAN_VERIFICATION_ERROR} ${MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION}`
  // //   }
  // // ),
  // maxNumberReceivedInputData: z.string({
  //   required_error: DEFAULT_REQUIRED_ERROR
  // }),
  // // .refine(
  // //   (value) =>
  // //     parseInt(value, 10) <= Number(MAX_NUMBER_RECEIVED_FILES_INPUT_DATA),
  // //   {
  // //     message: `${DEFAULT_NUMBER_CHECK_RECEIVED_FILES_INPUT_DATA_ERROR} ${MAX_NUMBER_RECEIVED_FILES_INPUT_DATA}`
  // //   }
  // // ),
  // maxNumberReceivedInputDataVerification: z.string({
  //   required_error: DEFAULT_REQUIRED_ERROR
  // }),
  // // .refine(
  // //   (value) =>
  // //     parseInt(value, 10) <=
  // //     Number(MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA),
  // //   {
  // //     message: `${DEFAULT_NUMBER_CHECK_RECEIVED_FILES_VERIFICATION_INPUT_DATA_ERROR} ${MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA}`
  // //   }
  // // ),
  // numberHoursRecallInputFiles: z.string({
  //   required_error: DEFAULT_REQUIRED_ERROR
  // })
  // // .refine(
  // //   (value) =>
  // //     parseInt(value, 10) <= Number(MAX_NUMBER_HOURS_RECALL_INPUT_FILES),
  // //   {
  // //     message: `${DEFAULT_NUMBER_HOURS_RECALL_INPUT_FILES} ${MAX_NUMBER_HOURS_RECALL_INPUT_FILES} (h)`
  // //   }
  // // )
})

export const projectInfoSchema = z.object({
  code: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, DEFAULT_REQUIRED_ERROR),
  name: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, DEFAULT_REQUIRED_ERROR),
  division: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, DEFAULT_REQUIRED_ERROR),
  key: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, DEFAULT_REQUIRED_ERROR),
  startTime: z.any(),
  endTime: z.any()
})

export const projectFormSchema = z.object({
  projectConfigSchema,
  projectInfoSchema
})

export type ProjectFormSchema = z.infer<typeof projectFormSchema>
