/** Compares versions such as "0.5.1" by their numbers */
export const isOlderVersion = (version: string, than: string): boolean =>
  version.localeCompare(than, "en", { numeric: true }) < 0
