import { $ as zx } from "zx";

// Child processes share the terminal. Use `$` from "zx" to capture output.
// oxlint-disable-next-line id-length -- Matches the zx shell name.
export const $ = zx({ stdio: "inherit" });
