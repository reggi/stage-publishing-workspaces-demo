# Workspace staged-publishing demo

This repository tests OIDC staged publishing with a public root package and two npm workspaces. It uses the same pinned template-oss fork as the [single-package demo](https://github.com/reggi/stage-publishing-demo).

## Packages

| Path | Package | Runtime dependency |
| --- | --- | --- |
| `.` | `@dopler-effect-2019/stage-publishing-workspaces-demo` | core |
| `packages/core` | `@dopler-effect-2019/stage-publishing-workspaces-demo-core` | utils |
| `packages/utils` | `@dopler-effect-2019/stage-publishing-workspaces-demo-utils` | None |

All packages start at `0.1.0`. Versions are independent. Release planning must also update packages that depend on a changed workspace.

The root exports `greet(name)`. Core formats the greeting. Utils removes extra whitespace from the name.

## Local checks

Use Node.js 24.15 or a compatible Node.js 26 release.

```sh
npm ci --ignore-scripts
npm run test-all
npm run lint-all --ignore-scripts
npm run postlint --workspaces --include-workspace-root --if-present --ignore-scripts
npm run test:cover --workspaces --include-workspace-root --if-present
```

`test-all` runs each package's tests. The explicit lint and postlint commands also work when npm disables automatic lifecycle scripts. To regenerate managed files after a configuration change, run:

```sh
npm run template-oss-apply --ignore-scripts
```

Do not edit generated workflows directly. CI uses Linux and Windows, not macOS.

## Publishing

The template dependency is pinned to `reggi/template-oss` at `7eddc9431db9f27d66d782ab2bf238b7e5ffdce0`. Each package uses `publishMode: "stage"`. The helper packs each selected package separately and stages its exact tarball. This is not a test of direct `npm stage publish --workspaces` support.

This checkout has local setup only. No packages, GitHub releases, or stages have been published for this demo. Before enabling release automation, publish the initial packages manually, establish matching GitHub release baselines, and configure a stage-only trusted publisher for each package. Each publisher must trust `reggi/stage-publishing-workspaces-demo` and the calling workflow `release.yml`.

The remote repository has no commits or branches yet. Template-oss reads remote branches when it generates workflow branch filters. After the initial `main` branch exists, run template generation again before adding the workflows to the setup PR. Until then, the generated branch filters are incomplete.

The approval order is utils, core, then root. Approval requires manual inspection and npm 2FA. Verify all selected public package versions and tarball integrities before creating their GitHub releases.

The planned test has two release cycles. A utils fix must include all three packages. A later core fix must include only core and root. Verify that the second release PR can open while the first release is still staged, but do not merge it until the first release is finalized.

Repository policies are unchanged. A readiness check is not an enforced merge restriction unless the required repository policies are configured.
