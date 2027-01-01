import buffer from "buffer";

// Polyfill SlowBuffer removed in Node 24 (needed by buffer-equal-constant-time via jsonwebtoken)
if (!buffer.SlowBuffer) {
  buffer.SlowBuffer = buffer.Buffer;
}

const { default: app } = await import("../dist/server.js");

export default app;
