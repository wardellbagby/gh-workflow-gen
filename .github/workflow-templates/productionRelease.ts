import { AppWorkflow } from "./index";
import { basicSetup } from "./helpers/basicSetup.js";
import { test } from "./helpers/test.js";
import { NPM_PUBLISH } from "./helpers/Versions.js";

export const productionRelease: AppWorkflow = {
  name: "Release to NPM",
  on: {
    push: {
      tags: ["v*"],
    },
  },
  jobs: {
    test,
    publish: {
      name: "Release to NPM registry",
      needs: test,
      "runs-on": "ubuntu-latest",
      permissions: {
        contents: "read",
        packages: "write",
        // Required for npm trusted publishing (OIDC).
        "id-token": "write",
      },
      steps: [
        ...basicSetup,
        {
          // dist/ is gitignored and npm-publish doesn't run prepublishOnly,
          // so it has to be built here or it won't be in the package.
          name: "Build",
          run: "npm run build",
        },
        {
          // Trusted publishing requires npm 11.5.1 or newer.
          name: "Update npm",
          run: "npm install -g npm@latest",
        },
        {
          // No token: authenticates through npm trusted publishing (OIDC).
          name: "Publish to NPM",
          uses: NPM_PUBLISH,
          with: {
            registry: "https://registry.npmjs.org/",
          },
        },
        {
          name: "Publish to GitHub",
          uses: NPM_PUBLISH,
          with: {
            token: "${{ secrets.GITHUB_TOKEN }}",
            registry: "https://npm.pkg.github.com",
          },
        },
      ],
    },
  },
};
