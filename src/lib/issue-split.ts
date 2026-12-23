// How one issue of paddy is shared out: each input batch record gives only what is still
// left on it, and each picked place takes only its planned share, in fill order.

export type IssueSource = { id: unknown; issued_qty?: unknown; used_qty?: unknown };
export type IssuePlace = { id: unknown; qtyQtl: number };
export type IssueShare<T extends IssueSource> = { issued: T; placeId: string; quantity: number };

const TINY = 0.0005;
const round = (value: number) => Number(value.toFixed(3));

export function splitIssue<T extends IssueSource>(
  sources: readonly T[],
  plan: readonly IssuePlace[],
  quantity: number,
): { shares: IssueShare<T>[]; left: number } {
  let left = Math.max(0, Number(quantity) || 0);
  const places = plan.map((place) => ({ id: String(place.id), room: Math.max(0, Number(place.qtyQtl) || 0) }));
  const shares: IssueShare<T>[] = [];
  let index = 0;
  for (const issued of sources) {
    let available = Number(issued.issued_qty || 0) - Number(issued.used_qty || 0);
    while (left > TINY && available > TINY && index < places.length) {
      const place = places[index];
      if (!place || place.room <= TINY) {
        index += 1;
        continue;
      }
      const take = round(Math.min(left, available, place.room));
      if (take <= 0) break;
      shares.push({ issued, placeId: place.id, quantity: take });
      left -= take;
      available -= take;
      place.room -= take;
    }
  }
  return { shares, left: left <= TINY ? 0 : round(left) };
}
