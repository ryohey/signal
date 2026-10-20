import { SongStore } from "@signal-app/core"

// App-wide service instances. Classes keep taking their dependencies through
// constructors; this module is the single place that wires them together.
export const songStore = new SongStore()
