"use client";

import { QRCode } from "@/components/tv/QRCode";

/** The QR code in the corner that opens the phone page. */
export function JoinCode() {
  return (
    <div className="tv-corner absolute top-16 right-4 z-40">
      <div className="text-center">
        <QRCode
          url={
            typeof window !== "undefined"
              ? window.location.origin
              : "http://localhost:3000"
          }
          size={120}
          className="opacity-60 hover:opacity-100 transition-opacity duration-300"
        />
        <div className="tv-small-print text-xs text-gray-400 mt-1 opacity-60">
          Scan to join
        </div>
      </div>
    </div>
  );
}
