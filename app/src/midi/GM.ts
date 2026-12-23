export const getCategoryIndex = (programNumber: number) =>
  Math.floor(programNumber / 8)

// Program numbers of the GS drum kits that have a localized name
export const drumKitProgramNumbers: readonly number[] = [
  0, 8, 16, 24, 25, 32, 40, 48, 56,
]

export const categoryEmojis = [
  "🎹",
  "🔔",
  "🎹",
  "🎸",
  "🎸",
  "🎻",
  "🧑‍🤝‍🧑",
  "🎺",
  "🎷",
  "🍾",
  "🕹️",
  "🔮",
  "⚡",
  "🍛",
  "🥁",
  "🚁",
]
