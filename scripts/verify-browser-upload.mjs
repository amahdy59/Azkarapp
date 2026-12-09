import { verifyBrowserBuild } from "./browser-build.mjs";
import { browserTestPort } from "./browser-test-port.mjs";

const receipt = await verifyBrowserBuild(process.argv[2], browserTestPort());
console.log(`Uploaded browser build verified: ${receipt.sha}, ${receipt.files.length} files.`);
