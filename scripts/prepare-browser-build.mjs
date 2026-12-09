import { build } from "vite";
import { sealBrowserBuild } from "./browser-build.mjs";
import { browserTestEnvironment } from "./browser-test-environment.mjs";
import { browserTestPort } from "./browser-test-port.mjs";

const directory = "output/browser-build";
const port = browserTestPort();
Object.assign(process.env, browserTestEnvironment(port));
await build({ build: { outDir: directory } });
const receipt = await sealBrowserBuild(directory, port);
console.log(`Prepared ${receipt.files.length} verified browser files for ${receipt.sha}.`);
