import { describe, expect, it, vi } from "vitest";
import {
  cameraErrorMessage,
  parseScannedAddress,
  stopCameraStream,
  supportsQrScan,
} from "./send-ui";

describe("QR scan helpers", () => {
  it("enables QR scan only when BarcodeDetector, getUserMedia, and coarse pointer exist", () => {
    const fakeDetector = class {
      detect = async () => [];
    };
    const coarse = { matchMedia: () => ({ matches: true }) as MediaQueryList };
    const fine = { matchMedia: () => ({ matches: false }) as MediaQueryList };
    const navWithCam = { mediaDevices: { getUserMedia: vi.fn() } };

    expect(supportsQrScan({ ...coarse, BarcodeDetector: fakeDetector }, navWithCam)).toBe(true);
    expect(supportsQrScan({ ...fine, BarcodeDetector: fakeDetector }, navWithCam)).toBe(false);
    expect(supportsQrScan(coarse, navWithCam)).toBe(false);
    expect(supportsQrScan({ ...coarse, BarcodeDetector: fakeDetector }, {})).toBe(false);
  });

  it("extracts addresses from plain strings and payment URIs", () => {
    expect(
      parseScannedAddress(
        "web+stellar:pay?destination=GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7&amount=10",
      ),
    ).toBe("GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7");
    expect(parseScannedAddress("ethereum:0x1234567890abcdef?value=1")).toBe("0x1234567890abcdef");
    expect(parseScannedAddress("solana:9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin")).toBe(
      "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin",
    );
    expect(parseScannedAddress("  GAAZ I4TC  ")).toBe("GAAZI4TC");
  });

  it("explains camera permission refusals in plain words", () => {
    const err = new Error("denied");
    err.name = "NotAllowedError";
    expect(cameraErrorMessage(err)).toContain("Camera access was blocked");
  });

  it("stops every camera track when the sheet closes", () => {
    const stopA = vi.fn();
    const stopB = vi.fn();
    stopCameraStream({ getTracks: () => [{ stop: stopA }, { stop: stopB }] });
    expect(stopA).toHaveBeenCalledOnce();
    expect(stopB).toHaveBeenCalledOnce();
  });
});
