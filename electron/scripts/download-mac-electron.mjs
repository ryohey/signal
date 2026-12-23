// Downloads Electron for both kinds of Macs, one after the other. While the
// universal package is made, both are downloaded at once. Their common list of
// checksums then gets in its own way, and "dest already exists." ends the build.
import fs from "node:fs"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
// the same version that writes to the cache during packaging
const { downloadArtifact } = createRequire(
  require.resolve("@electron/packager"),
)("@electron/get")
const { version } = JSON.parse(
  fs.readFileSync(require.resolve("electron/package.json"), "utf8"),
)

for (const arch of ["x64", "arm64"]) {
  const artifact = { version, artifactName: "electron", platform: "mas", arch }
  console.log(await downloadArtifact(artifact))
}
