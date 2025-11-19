export const chunkPromises = async <T>(
  promises: Promise<T>[],
  chunkSize: number
) => {
  if (promises.length <= 0) return
  let chunks = []
  let results = []
  for (let i = 0; i < promises.length; i += chunkSize) {
    chunks = promises.slice(i, i + chunkSize)
    const chunkResult = await Promise.all(chunks)
    results.push(...chunkResult)
  }
  return results
}
