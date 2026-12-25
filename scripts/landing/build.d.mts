export interface Variant { file: string; prefix: string; lang: 'ja' | 'en'; forced: string; url: string }
export const SITE: string;
export const VARIANTS: Variant[];
export function build(variant: Variant): string;
export function buildLandingPages(): Record<string, string>;
export const content: Record<string, unknown>;
