# Store releases

Pushing a tag releases that commit to the Microsoft Store and the Mac App Store.

```sh
git tag v0.5.0
git push origin v0.5.0
```

You can also create the tag by publishing a GitHub Release. Leave its
description blank so the workflow can fill it with the reviewed changelog.
Existing descriptions, drafts and prereleases are left alone.

The version comes from the tag. It must be higher than the version in the stores. `electron/package.json` does not have to be edited.

The workflow is [`store-release.yml`](../.github/workflows/store-release.yml). To retry one store, run it by hand and choose the tag in "Use workflow from".

If the Mac upload failed because of a Fastfile bug, re-running the original
tag would use the same broken Fastfile. After merging the fix, push a tag
such as `v0.6.0-mac` on the corrected commit. This tests and builds the
existing `v0.6.0` source with only the Fastfile from the retry tag. It runs
the Mac submission only. Check App Store Connect before retrying a build
that may already have been submitted.

## Rules

- This repository is public and the store versions are paid. Never upload the packages as artifacts or to GitHub Releases.
- Never use `pull_request_target` in a workflow that builds or releases the app.

## Setup

Create an environment named `store-release` in Settings > Environments. Under "Deployment branches and tags", allow only the tag pattern `v*`. Also add a tag ruleset for `v*` so that only maintainers can create these tags. Add everything below to the environment, not to the repository.

### Variables

| Name | Value |
| --- | --- |
| `FIREBASE_*` | The six values listed in `.env.example` |
| `WINDOWS_PUBLISHER`, `WINDOWS_PUBLISHER_DISPLAY_NAME`, `WINDOWS_PACKAGE_IDENTITY_NAME`, `WINDOWS_PACKAGE_DISPLAY_NAME`, `WINDOWS_PACKAGE_DESCRIPTION` | The values in `electron/.env` on the Windows machine |
| `APPLE_DISTRIBUTION_CERTIFICATE_NAME`, `APPLE_INSTALLER_CERTIFICATE_NAME` | The values in `electron/.env` on the Mac |
| `APPLE_USES_NON_EXEMPT_ENCRYPTION` | `true` or `false`, the same answer as in earlier App Store submissions |
| `STORE_AUTO_SUBMIT` | Leave unset for the first release. See below |

### Secrets

| Name | Value |
| --- | --- |
| `PARTNER_CENTER_TENANT_ID`, `PARTNER_CENTER_CLIENT_ID`, `PARTNER_CENTER_CLIENT_SECRET` | A Microsoft Entra application that has the Manager role in Partner Center |
| `PARTNER_CENTER_SELLER_ID` | The seller ID in Partner Center, under Account settings > Legal info > Developer |
| `APPLE_CERTIFICATES_P12_BASE64` | The distribution and installer certificates with their private keys, exported from Keychain Access as one `.p12` and encoded with `base64 -i` |
| `APPLE_CERTIFICATES_PASSWORD` | The password of that `.p12` |
| `APPLE_PROVISIONING_PROFILE_BASE64` | The Mac App Store provisioning profile, encoded with `base64 -i` |
| `APP_STORE_CONNECT_KEY_ID`, `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_KEY_P8` | A team API key that has the App Manager role. The last value is the text of the `.p8` file |

The client secret, the certificates, and the provisioning profile expire and must be replaced from time to time.

## The first release

While `STORE_AUTO_SUBMIT` is not `true`, both stores stop before review:

- **Microsoft Store:** the package is uploaded as a draft. This replaces any draft that is already in Partner Center. Check the prices of the draft there, including the prices per market, and submit it.
- **Mac App Store:** the build is uploaded and the version is prepared. Select the build in App Store Connect and submit it.

When the result is right, set `STORE_AUTO_SUBMIT` to `true`. Later tags are then submitted for review, and released when they are approved.

## Price of the Windows version

The app uses the newer pricing in Partner Center, which the submission API cannot read. Each release therefore sends the price tier in `WINDOWS_STORE_PRICE_ID` in the workflow. `Tier1122` is USD 19.99.

When you change the price in Partner Center, change the tier in the workflow too. Otherwise the next release reverts it. See the [price tiers](https://learn.microsoft.com/en-us/windows/apps/publish/msstore-dev-cli/commands#paid-apps-and-pricing).

## Release notes

Include [changelog entries](../changelog/README.md) in the implementation PR.
The notes job publishes text on GitHub for a tested desktop tag. It does not
indicate approval by either store. Each store job reads the current live
version from its own API and includes the changes since that tag. GitHub and
the site show every applicable change. When a translation exceeds the store
limit (1,500 characters on Windows, 4,000 on Mac), the store receives whole
bullets in order followed by a link to the full desktop history. A job with
no applicable entries or no room for the first bullet stops before submission.
