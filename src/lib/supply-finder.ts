import type { Need, Organization, Stock } from "../types";

export interface SourceMatch {
  stock: Stock;
  distanceKm: number | null;
  score: number;
  fulfilment: "full" | "partial";
  shelfLifeDays: number | null;
  reasons: string[];
}

export interface RescueOpportunity {
  stock: Stock;
  requests: Need[];
  valueAtRisk: number;
  daysToExpiry: number;
}

function numberOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function distanceKm(from: Organization, stock: Stock): number | null {
  const fromLat = numberOrNull(from.latitude);
  const fromLng = numberOrNull(from.longitude);
  const toLat = numberOrNull(stock.organization_latitude);
  const toLng = numberOrNull(stock.organization_longitude);
  if ([fromLat, fromLng, toLat, toLng].some(value => value === null)) return null;
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latDelta = radians(toLat! - fromLat!);
  const lngDelta = radians(toLng! - fromLng!);
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(radians(fromLat!)) * Math.cos(radians(toLat!)) * Math.sin(lngDelta / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${date}T00:00:00`);
  return Math.floor((target.valueOf() - today.valueOf()) / 86_400_000);
}

export function findSources(request: Need, requester: Organization, inventory: Stock[]): SourceMatch[] {
  return inventory
    .filter(stock => stock.organization_id !== requester.id && stock.product_id === request.product_id && stock.quantity > stock.reserved)
    .filter(stock => !stock.expiry || stock.expiry >= request.needed_by)
    .map(stock => {
      const available = stock.quantity - stock.reserved;
      const proximity = distanceKm(requester, stock);
      const shelfLifeDays = daysUntil(stock.expiry);
      const fulfilment: SourceMatch["fulfilment"] = available >= request.available_need ? "full" : "partial";
      const coverageScore = Math.min(available / Math.max(request.available_need, 1), 1) * 45;
      const distanceScore = proximity === null ? 6 : Math.max(0, 22 - proximity * 1.1);
      const shelfScore = shelfLifeDays === null ? 10 : shelfLifeDays >= 180 ? 18 : shelfLifeDays >= 60 ? 12 : 5;
      const score = Math.round(coverageScore + distanceScore + shelfScore + (stock.organization_verified ? 15 : 0));
      const reasons = [
        available >= request.available_need ? `Can cover all ${request.available_need} ${request.unit}` : `Can cover ${available} of ${request.available_need} ${request.unit}`,
        proximity === null ? "Pilot distance unavailable" : `${proximity} km away in the pilot map`,
        stock.expiry ? `${shelfLifeDays} days of shelf life remaining` : "No expiry date recorded",
      ];
      return { stock, distanceKm: proximity, score, fulfilment, shelfLifeDays, reasons };
    })
    .sort((left, right) => right.score - left.score || left.stock.unit_price - right.stock.unit_price);
}

export function findExpiryRescue(ownerId: number, inventory: Stock[], requests: Need[]): RescueOpportunity[] {
  return inventory
    .filter(stock => stock.organization_id === ownerId && stock.quantity > stock.reserved)
    .map(stock => {
      const daysToExpiry = daysUntil(stock.expiry);
      const matchingRequests = requests.filter(request => request.organization_id !== ownerId && request.status === "open" && request.available_need > 0 && request.product_id === stock.product_id && (!stock.expiry || stock.expiry >= request.needed_by));
      return {
        stock,
        requests: matchingRequests,
        valueAtRisk: (stock.quantity - stock.reserved) * stock.unit_price,
        daysToExpiry: daysToExpiry ?? 9_999,
      };
    })
    .filter(item => item.daysToExpiry <= 180 && item.daysToExpiry >= 0 && item.requests.length > 0)
    .sort((left, right) => left.daysToExpiry - right.daysToExpiry);
}
