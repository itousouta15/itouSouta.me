"use client";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()}>
      列印
    </button>
  );
}
