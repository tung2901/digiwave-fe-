export function convertTime(seconds: number): string {
  const weeks = Math.floor(seconds / (3600 * 24 * 7))
  seconds -= weeks * (3600 * 24 * 7)

  const days = Math.floor(seconds / (3600 * 24))
  seconds -= days * (3600 * 24)

  const hours = Math.floor(seconds / 3600)
  seconds -= hours * 3600

  const minutes = Math.floor(seconds / 60)
  seconds -= minutes * 60

  const parts = []

  if (weeks > 0) {
    parts.push(`${weeks} Tuần`)
  }
  if (days > 0) {
    parts.push(`${days} Ngày`)
  }
  if (hours > 0) {
    parts.push(`${hours} Tiếng`)
  }
  if (minutes > 0) {
    parts.push(`${minutes} Phút`)
  }
  if (seconds > 0) {
    parts.push(`${seconds} Giây`)
  }

  return parts.join(', ')
}

export function waitForSeconds(seconds: number): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      resolve()
    }, seconds * 1000)
  })
}
