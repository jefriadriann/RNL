import React from "react";

// Both decals share the photo's coordinates, including when the viewport crops it.
export default function FleetPhoto() {
  return (
    <svg className="fleet-photo" viewBox="0 0 2172 724" aria-hidden="true">
      <image href="/port.webp" width="2172" height="724" />
      <g transform="translate(1268 390) skewY(-6) skewX(-4)">
        <svg x="-56" y="-23" width="112" height="46" viewBox="14 186 665 273">
          <image
            href="/logo.png"
            width="693"
            height="673"
            style={{ mixBlendMode: "multiply" }}
          />
        </svg>
      </g>
      <g
        transform="translate(1704 343) skewY(4) scale(.83 1)"
        opacity=".92"
        style={{ mixBlendMode: "screen" }}
      >
        <svg x="-230" y="-86" width="460" height="172" viewBox="12 188 665 267">
          <image
            href="/logo.png"
            width="693"
            height="673"
            style={{ filter: "grayscale(1) invert(1) contrast(2)" }}
          />
        </svg>
      </g>
    </svg>
  );
}
