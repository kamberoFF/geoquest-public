// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const fs = require("fs");
const path = require("path");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push("sql");
config.resolver.assetExts.push("db", "wasm");

config.server = config.server || {};
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    // Serve geodata.db as a plain static file with Content-Length.
    //
    // fs.createReadStream().pipe(res) is async — if Metro cleans up the
    // response object after the synchronous handler returns, it can destroy
    // the socket mid-stream and leave OkHttp waiting forever with no error.
    // Using fs.readFile callback + res.end(buffer) is a single atomic
    // operation: Metro cannot interfere once res.end() is called.
    if (req.url.startsWith("/geodata-download")) {
      const filePath = path.join(__dirname, "assets", "geodata", "geodata.db");

      // Write headers SYNCHRONOUSLY before this handler returns so Metro's
      // connect framework cannot intercept or modify the response object.
      // Then pipe the file — createReadStream handles backpressure correctly
      // without buffering 47MB into a single Node Buffer (which causes the
      // socket to be destroyed mid-write under TCP backpressure).
      let stat;
      try {
        stat = fs.statSync(filePath);
      } catch {
        res.writeHead(404);
        res.end("geodata.db not found");
        return;
      }

      res.writeHead(200, {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(stat.size),
      });

      const stream = fs.createReadStream(filePath);
      stream.on("error", () => res.destroy());
      stream.pipe(res);
      return;
    }

    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    middleware(req, res, next);
  };
};

module.exports = config;
