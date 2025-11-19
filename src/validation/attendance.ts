import { DEFAULT_REQUIRED_ERROR } from '@/const/validation'
import { z } from 'zod'

export const taskSchema = z.object({
  name: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, 'Tên không được để trống'),
  requirement: z.coerce
    .number({
      required_error: DEFAULT_REQUIRED_ERROR,
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(0, 'Định mức không được nhỏ hơn 0'),
  unit: z
    .string({
      required_error: DEFAULT_REQUIRED_ERROR
    })
    .min(1, 'Đơn vị không được để trống')
})

export const staffSchema = z.object({
  fullName: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, 'Tên không được để trống'),
  baseSalary: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(0, 'Lương cơ bản không được nhỏ hơn 0'),
  projectSalary: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(0, 'Lương dự án không được nhỏ hơn 0'),
  overtimeFactor: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(0, 'Hệ số lương tăng ca không được nhỏ hơn 0'),
  sundayFactor: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(0, 'Hệ số lương chủ nhật không được nhỏ hơn 0')
})

export const taskRecordSchema = z.object({
  task: z.any(),
  workingDuration: z.coerce.number(),
  taskType: z
    .string({
      required_error: DEFAULT_REQUIRED_ERROR
    })
    .min(1, 'Loại công việc không được để trống'),
  description: z
    .string({
      required_error: DEFAULT_REQUIRED_ERROR
    })
    .min(1, 'Mô tả không được để trống'),
  completedAmount: z.coerce.number()
})

export const staffCostSchema = z.object({
  staff: z.any(),
  date: z.string(),
  isAdd: z.boolean(),
  amount: z.coerce
    .number({
      message: DEFAULT_REQUIRED_ERROR
    })
    .gte(0, 'Tiền không được nhỏ hơn 0'),
  description: z
    .string({
      required_error: DEFAULT_REQUIRED_ERROR
    })
    .min(1, 'Mô tả không được để trống')
})
