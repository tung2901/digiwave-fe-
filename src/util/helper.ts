export function createArrayFrom1ToN(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1)
}

export function arrayToObjectById<T>(arr: T[]): { [key: number]: T } {
  return arr.reduce((acc, obj) => {
    acc[(obj as any).id] = obj
    return acc
  }, {} as { [key: number]: T })
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 3
  }).format(value)
}

export function formatNumber(
  value: number,
  minimumFractionDigits: number = 0,
  maximumFractionDigits: number = 2
): string {
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: minimumFractionDigits,
    maximumFractionDigits: maximumFractionDigits
  }).format(value)
}
