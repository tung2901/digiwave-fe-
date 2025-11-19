export function capitalizeFirstLetter(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function endsWith(sourceString: string, ending: string): boolean {
  return sourceString.endsWith(ending);
}

export function convertStringToOcrKey(str: string): string {
  const result = str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritical marks
    .replace(/đ/g, "d") // Convert đ to d
    .replace(/Đ/g, "D") // Convert Đ to D
    .replace(/[^\w\s]/g, "") // Remove non-alphanumeric characters except spaces
    .replace(/\s+/g, "") // Remove spaces
    .toLowerCase(); // Convert to lowercase
  return result;
}
