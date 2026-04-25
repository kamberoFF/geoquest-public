type LogValue = unknown;

function formatMessage(scope: string, message: string) {
  return `[${scope}] ${message}`;
}

export function createLogger(scope: string) {
  return {
    log(message: string, ...args: LogValue[]) {
      if (__DEV__) console.log(formatMessage(scope, message), ...args);
    },
    warn(message: string, ...args: LogValue[]) {
      if (__DEV__) console.warn(formatMessage(scope, message), ...args);
    },
    error(message: string, ...args: LogValue[]) {
      console.error(formatMessage(scope, message), ...args);
    },
  };
}
