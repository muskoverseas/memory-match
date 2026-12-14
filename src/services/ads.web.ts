// The ads SDK only exists on phones. In the browser preview this file is used
// in place of ads.ts, and the game runs without ads.

export async function initAds(): Promise<void> {}

export function showInterstitialThen(next: () => void): void {
  next();
}
