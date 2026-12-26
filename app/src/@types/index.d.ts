declare module "*.png"
declare module "*.svg"
declare module "*?worker&inline" {
  const WorkerConstructor: new () => Worker
  export default WorkerConstructor
}

interface Window {
  webkitAudioContext: typeof AudioContext
}
