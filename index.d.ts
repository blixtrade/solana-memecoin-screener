export interface ScreenerRow {
  mint: string;
  symbol?: string;
  priceUsd?: number | null;
  liquidityUsd?: number | null;
  volume24h?: number | null;
  marketCapUsd?: number | null;
  ageMs?: number | null;
  [key: string]: unknown;
}

export interface ScreenFilters {
  minLiq?: number;
  minVol?: number;
  maxAge?: number;
  minMcap?: number;
  maxMcap?: number;
  sort?: string;
  limit?: number;
  [key: string]: unknown;
}

export declare const SORT_KEYS: string[];
export declare function fromGecko(pool: unknown, tokens?: Map<string, unknown>, now?: number): ScreenerRow | null;
export declare function fromDexScreener(pair: unknown, now?: number): ScreenerRow | null;
export declare function load(source: string, pages?: number): Promise<ScreenerRow[]>;
export declare function parseDuration(text: string): number;
export declare function parseAmount(text: string): number;
export declare function filterRows(rows: ScreenerRow[], filters?: ScreenFilters): ScreenerRow[];
export declare function screen(rows: ScreenerRow[], filters?: ScreenFilters): ScreenerRow[];
export declare function usd(value: number | null | undefined): string;
export declare function price(value: number | null | undefined): string;
export declare function age(ms: number | null | undefined): string;
