import type { PdfDetectedSpace } from "./pdfAreaEstimation.types";

const M2_PER_PING = 3.305785;

function normalizeArea(areaM2: number) {
  return Number.isFinite(areaM2) && areaM2 > 0 ? areaM2 : 0;
}

export function calculateIncludedArea(spaces: PdfDetectedSpace[]) {
  return spaces.reduce((total, space) => {
    return space.included ? total + normalizeArea(space.estimatedAreaM2) : total;
  }, 0);
}

export function calculateExcludedArea(spaces: PdfDetectedSpace[]) {
  return spaces.reduce((total, space) => {
    return space.included ? total : total + normalizeArea(space.estimatedAreaM2);
  }, 0);
}

export function convertM2ToPing(m2: number) {
  return normalizeArea(m2) / M2_PER_PING;
}

export function calculateNeedsReviewCount(spaces: PdfDetectedSpace[]) {
  return spaces.filter((space) => {
    return (
      normalizeArea(space.estimatedAreaM2) === 0 ||
      space.confidence < 0.7 ||
      space.note?.includes("需人工確認")
    );
  }).length;
}
