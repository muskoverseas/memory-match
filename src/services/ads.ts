import mobileAds, {
  AdEventType,
  AdsConsent,
  AgeRestrictedTreatment,
  InterstitialAd,
  MaxAdContentRating,
  TestIds,
} from 'react-native-google-mobile-ads';

// ---------------------------------------------------------------------------
// Settings to change before release
// ---------------------------------------------------------------------------

/**
 * The real interstitial ad unit id from AdMob ("Between Rounds"). Release
 * builds use it; development builds always use Google's test ads (see below).
 * Set it to null to show test ads in release builds too.
 * The AdMob app id is separate: it is "androidAppId" in app.json.
 */
const LIVE_INTERSTITIAL_UNIT_ID: string | null = 'ca-app-pub-3539020392401368/6475898997';

/**
 * When true, every ad is tagged as child-directed, limited to a G rating, and
 * never personalised. The Play Console audience is 13 and over, so this is a
 * precaution in case Google judges that the game appeals to children; it is
 * required if an under-13 age group is ever declared.
 * Before setting it to false: allow the advertising ID permission again (it is
 * blocked in app.json) and add a "Privacy choices" row in Settings so players
 * in Europe can change their ad consent.
 */
const CHILD_DIRECTED = true;

/** A full-screen ad is offered after every this-many finished rounds. */
const ROUNDS_BETWEEN_ADS = 3;

// ---------------------------------------------------------------------------

// Development builds always use test ads: tapping a live ad of your own can
// get the AdMob account suspended.
const INTERSTITIAL_UNIT_ID =
  !__DEV__ && LIVE_INTERSTITIAL_UNIT_ID ? LIVE_INTERSTITIAL_UNIT_ID : TestIds.INTERSTITIAL;

let started = false;
/** True once consent allows ads and the ads SDK has started. No ad is ever requested before this. */
let sdkReady = false;
let interstitial: InterstitialAd | null = null;
let interstitialLoading = false;
let interstitialLoaded = false;
let roundsSinceAd = 0;
/** What to do once the ad on screen is closed. */
let afterAd: (() => void) | null = null;

function finishAd() {
  const next = afterAd;
  afterAd = null;
  next?.();
}

function loadInterstitial() {
  if (!sdkReady || interstitialLoading) return;
  interstitialLoading = true;
  interstitialLoaded = false;
  const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_UNIT_ID, {
    requestNonPersonalizedAdsOnly: CHILD_DIRECTED,
  });
  interstitial = ad;
  ad.addAdEventListener(AdEventType.LOADED, () => {
    if (interstitial !== ad) return;
    interstitialLoading = false;
    interstitialLoaded = true;
  });
  ad.addAdEventListener(AdEventType.CLOSED, () => {
    finishAd();
    // Each ad can be shown once, so fetch the next one straight away.
    if (interstitial === ad) loadInterstitial();
  });
  ad.addAdEventListener(AdEventType.ERROR, () => {
    // No ad available, or it failed while showing. The game carries on, and
    // the next finished round tries again.
    finishAd();
    if (interstitial !== ad) return;
    interstitialLoading = false;
    interstitialLoaded = false;
    interstitial = null;
  });
  ad.load();
}

/**
 * Asks for ad consent where the law requires it, then starts the ads SDK and
 * fetches the first ad. Call once when the app opens. It never throws: if
 * anything fails the game simply runs without ads.
 */
export async function initAds(): Promise<void> {
  if (started) return;
  started = true;
  try {
    await mobileAds().setRequestConfiguration({
      // Google's current setting for child-directed ads; it replaces the two older "tag for" settings.
      ageRestrictedTreatment: CHILD_DIRECTED ? AgeRestrictedTreatment.CHILD : AgeRestrictedTreatment.UNSPECIFIED,
      maxAdContentRating: CHILD_DIRECTED ? MaxAdContentRating.G : MaxAdContentRating.PG,
    });

    // Shows Google's consent form when one is needed (Europe and the UK).
    // If this fails, the consent saved from an earlier session still applies.
    try {
      await AdsConsent.gatherConsent({ tagForUnderAgeOfConsent: CHILD_DIRECTED });
    } catch {
      // Carry on and check below whether ads may be requested.
    }
    const { canRequestAds } = await AdsConsent.getConsentInfo();
    if (!canRequestAds) return;

    await mobileAds().initialize();
    sdkReady = true;
    loadInterstitial();
  } catch {
    // Ads are optional; the game works without them.
  }
}

/**
 * Call when the player leaves a finished round, with what should happen next
 * (start a new round, go back to the map, and so on). Every few rounds a
 * full-screen ad is shown first and `next` runs when it closes. Otherwise, or
 * if no ad is ready, `next` runs straight away.
 */
export function showInterstitialThen(next: () => void): void {
  roundsSinceAd += 1;
  // The player can only press a button when no ad is covering the screen, so
  // anything still waiting for an ad to close is out of date.
  afterAd = null;

  const ad = interstitial;
  if (roundsSinceAd < ROUNDS_BETWEEN_ADS || !ad || !interstitialLoaded) {
    // Nothing is ready (for example the phone was offline earlier), so fetch one for next time.
    if (!interstitialLoaded) loadInterstitial();
    next();
    return;
  }

  roundsSinceAd = 0;
  interstitialLoaded = false;
  afterAd = next;
  ad.show().catch(() => {
    // The ad could not be shown (it may have expired). Carry on and fetch a fresh one.
    finishAd();
    if (interstitial === ad) {
      interstitial = null;
      loadInterstitial();
    }
  });
}
