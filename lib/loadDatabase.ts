import { createLogger } from "@/utils/logger";
import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system/legacy";

const logger = createLogger("loadGeoDatabase");

const DB_NAME = "geodata.db";
const DB_MIN_SIZE_BYTES = 30 * 1024 * 1024; // 30MB safety threshold for a ~50MB db

/**
 * Copies geodata.db from the app bundle into the expo-sqlite directory.
 *
 * DEV — Metro's unstable_path asset endpoint does not send a Content-Length
 * header for large binary files, causing OkHttp/URLSession to hang forever
 * waiting for EOF. Instead, we extract the Metro host from asset.uri and hit
 * the custom /geodata-download route defined in metro.config.js, which serves
 * the file as a plain static response with Content-Length. This lets the
 * client read exactly the expected bytes and close immediately.
 *
 * PROD — asset.downloadAsync() extracts the file from the APK (Android) or
 * .app bundle (iOS) to a local cache file:// URI. No network call is made.
 *
 * A tmp → verify → rename pattern ensures a crash mid-copy never corrupts
 * the live database path.
 */
export async function loadGeoDatabase(): Promise<void> {
  if (!FileSystem.documentDirectory) {
    throw new Error("FileSystem.documentDirectory is not available");
  }

  const dbDir = `${FileSystem.documentDirectory}SQLite/`;
  const dbPath = `${dbDir}${DB_NAME}`;
  const tmpPath = `${dbDir}${DB_NAME}.tmp`;

  logger.log("checking", dbPath);
  const info = await FileSystem.getInfoAsync(dbPath);
  if (info.exists && info.size > DB_MIN_SIZE_BYTES) {
    logger.log("healthy db found, skipping copy");
    return;
  }

  await FileSystem.makeDirectoryAsync(dbDir, { intermediates: true });
  await FileSystem.deleteAsync(tmpPath, { idempotent: true });

  const asset = Asset.fromModule(require("../assets/geodata/geodata.db"));

  if (__DEV__) {
    // Extract metro base URL (e.g. "http://192.168.0.3:8081") from asset.uri.
    const metroBase = asset.uri.match(/^(https?:\/\/[^/]+)/)?.[1];
    if (!metroBase) {
      throw new Error(
        `loadGeoDatabase: cannot extract Metro host from asset.uri: ${asset.uri}`,
      );
    }
    const downloadUrl = `${metroBase}/geodata-download`;
    logger.log("DEV: downloading from", downloadUrl);

    // createDownloadResumable gives us per-MB progress so we can distinguish
    // "truly hung" from "downloading slowly over a congested local network".
    let lastLoggedMB = 0;
    const download = FileSystem.createDownloadResumable(
      downloadUrl,
      tmpPath,
      {},
      ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
        const writtenMB = Math.floor(totalBytesWritten / (1024 * 1024));
        if (writtenMB > lastLoggedMB) {
          lastLoggedMB = writtenMB;
          const pct =
            totalBytesExpectedToWrite > 0
              ? ` (${Math.round(
                  (totalBytesWritten / totalBytesExpectedToWrite) * 100,
                )}%)`
              : "";
          logger.log(`${writtenMB} MB written${pct}`);
        }
      },
    );
    const result = await download.downloadAsync();
    if (!result) {
      throw new Error("[loadGeoDatabase] download was cancelled");
    }
    logger.log("DEV: download complete, status", result.status);
    if (result.status !== 200) {
      await FileSystem.deleteAsync(tmpPath, { idempotent: true });
      throw new Error(`geodata.db download failed — HTTP ${result.status}`);
    }
  } else {
    await asset.downloadAsync();
    if (!asset.localUri) {
      throw new Error("geodata.db: asset.localUri not set after download");
    }
    logger.log("PROD: copying from", asset.localUri);
    await FileSystem.copyAsync({ from: asset.localUri, to: tmpPath });
  }

  const tmpInfo = await FileSystem.getInfoAsync(tmpPath);
  logger.log("tmp info:", tmpInfo);
  if (!tmpInfo.exists || tmpInfo.size < DB_MIN_SIZE_BYTES) {
    const gotBytes = tmpInfo.exists ? tmpInfo.size : 0;
    await FileSystem.deleteAsync(tmpPath, { idempotent: true });
    throw new Error(
      `geodata.db copy incomplete — got ${gotBytes} bytes, expected >${DB_MIN_SIZE_BYTES}`,
    );
  }

  await FileSystem.deleteAsync(dbPath, { idempotent: true });
  await FileSystem.moveAsync({ from: tmpPath, to: dbPath });
  logger.log("done");
}
