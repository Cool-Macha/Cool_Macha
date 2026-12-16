import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Every page is rendered live from the database, so no incremental cache is needed.
export default defineCloudflareConfig({});
