export const SUPPORTED_TRANSPORTS = ["plane", "train", "car", "bus"] as const;
export type SupportedTripTransport = (typeof SUPPORTED_TRANSPORTS)[number];

const VALID_TRANSPORTS_SET = new Set<string>(SUPPORTED_TRANSPORTS);

export function getTransportIcon(transport: string): SupportedTripTransport {
  const norm = transport.toLowerCase().trim();
  if (VALID_TRANSPORTS_SET.has(norm)) return norm as SupportedTripTransport;
  return "plane";
}
