const {
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} = require("node:fs")
const path = require("node:path")
const msixTools = require("electron-windows-msix/lib/bin")

require("dotenv").config()

// from "--platform mas" or "--platform=mas"
const platform = process.argv.join("=").match(/--platform=(\w+)/)?.[1]

const packagerConfig = {
  appCategoryType: "public.app-category.music",
  buildVersion: process.env.BUILD_VERSION,
  icon: "./icons/icon",
  ignore: [
    "^/.gitignore",
    "^/src",
    "^/README.md",
    "^/tsconfig.json",
    "^/tsconfig.preload.json",
    "^/node_modules",
    "^/scripts",
    "^/out",
    "^/rolldown.config.mjs",
    "^/forge.config.js",
    "^/entitlements.plist",
    "^/entitlements.child.plist",
    "^/icons",
    "^/.env",
    "^/appx_assets",
    "^/appxmanifest.xml",
    "^/appxmanifest-template.xml",
    "^/RELEASE.md",
    "^/Gemfile",
    "^/fastlane",
    "^/vendor",
    "^/.bundle",
  ],
  overwrite: true,
  prune: false,
  osxUniversal: {
    x64ArchFiles: "*_mac",
  },
  extendInfo: {
    CFBundleDocumentTypes: [
      {
        CFBundleTypeExtensions: ["mid"],
        CFBundleTypeName: "MIDI File",
        CFBundleTypeRole: "Editor",
        LSHandlerRank: "Owner",
      },
    ],
    LSMultipleInstancesProhibited: true,
  },
}

switch (platform) {
  case "darwin":
    packagerConfig.platform = "darwin"
    packagerConfig.appBundleId = "jp.codingcafe.signal.dev"
    packagerConfig.osxSign = {
      platform: "darwin",
      identity: process.env.APPLE_DEVELOPER_CERTIFICATE_NAME,
      // otherwise a failure is ignored, and an unsigned app is packaged
      continueOnError: false,
      preEmbedProvisioningProfile: true,
      provisioningProfile: process.env.APPLE_PROVISIONING_PROFILE,
      optionsForFile: (filePath) => {
        const entitlements = filePath.includes(".app/")
          ? "entitlements.child.plist"
          : "entitlements.plist"
        return {
          hardenedRuntime: false,
          entitlements,
        }
      },
    }
    break
  case "mas":
    packagerConfig.platform = "mas"
    packagerConfig.appBundleId = "jp.codingcafe.signal"
    packagerConfig.osxSign = {
      platform: "mas",
      identity: process.env.APPLE_DISTRIBUTION_CERTIFICATE_NAME,
      // otherwise a failure is ignored, and an unsigned app is packaged
      continueOnError: false,
      preEmbedProvisioningProfile: true,
      provisioningProfile: process.env.APPLE_PROVISIONING_PROFILE,
      optionsForFile: (filePath) => {
        const entitlements = filePath.includes(".app/")
          ? "entitlements.child.plist"
          : "entitlements.plist"
        return {
          hardenedRuntime: false,
          entitlements,
        }
      },
    }
    break
}

// CI checks the build without the certificates
if (process.env.SKIP_SIGNING === "true") {
  delete packagerConfig.osxSign
}

// The tools of the newest Windows SDK. Without a path the maker looks only for
// the SDK of the MinVersion in the manifest.
const findWindowsKit = () => {
  const root = path.join(
    process.env["ProgramFiles(x86)"] ?? "",
    "Windows Kits/10/bin",
  )
  if (process.platform !== "win32" || !existsSync(root)) {
    return undefined
  }
  return readdirSync(root)
    .filter((name) => name.startsWith("10."))
    .sort((a, b) => b.localeCompare(a, "en", { numeric: true }))
    .map((name) => path.join(root, name, "x64"))
    .find((dir) => existsSync(path.join(dir, "makeappx.exe")))
}

// By default makepri.exe lists the images for scaled displays in separate files
// (resources.scale-150.pri), meant for the resource packages of a bundle. Windows
// ignores them in a single package and shows the image for 100% with a margin.
// The maker has no option for this, so its step that writes the configuration is
// wrapped here. make-windows-store.ps1 checks the result.
const { priConfig } = msixTools
msixTools.priConfig = async (program) => {
  await priConfig(program)
  const config = readFileSync(program.priConfig, "utf8")
  writeFileSync(
    program.priConfig,
    config.replace(/<packaging>.*<\/packaging>/s, ""),
  )
}

module.exports = {
  packagerConfig: {
    ...packagerConfig,
    protocols: [
      {
        name: "signal",
        schemes: [packagerConfig.appBundleId],
      },
    ],
  },
  makers: [
    {
      name: "@electron-forge/maker-pkg",
      config: {
        identity: process.env.APPLE_INSTALLER_CERTIFICATE_NAME,
      },
    },
    {
      name: "@electron-forge/maker-msix",
      config: {
        appManifest: "./appxmanifest.xml",
        packageAssets: "./appx_assets",
        windowsKitPath: process.env.WINDOWS_KIT_PATH || findWindowsKit(),
        // without a certificate the maker creates one
        ...(process.env.WINDOWS_CERTIFICATE_NAME && {
          windowsSignOptions: {
            certificateFile: process.env.WINDOWS_CERTIFICATE_NAME,
            certificatePassword: process.env.WINDOWS_CERTIFICATE_PASSWORD,
          },
        }),
      },
    },
  ],
}
