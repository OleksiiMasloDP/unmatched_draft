import { fileURLToPath } from "node:url";

export default {
  resolve: {
    alias: {
      vue: fileURLToPath(new URL("./plainVue.mjs", import.meta.url)),
    },
  },
};
