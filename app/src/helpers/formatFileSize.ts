const KB = 1024
const MB = KB * 1024

export const formatFileSize = (bytes: number) =>
  bytes < MB ? `${Math.ceil(bytes / KB)} KB` : `${(bytes / MB).toFixed(1)} MB`
