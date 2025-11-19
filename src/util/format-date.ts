// Function to format date
export function formatDate(dateString: any) {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
  const year = date.getFullYear();
  return `${day}/${month}/${year} - ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`;
}

// Other utility functions can be added here if needed
