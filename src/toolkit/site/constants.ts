// These destinations and vocabularies are reviewed source, never visitor input.
export const VERSION = '0.6.0';
export const OFFICIAL_HOST = 'orphe-oss.github.io';
export const SDK_ROOT = '/ORPHE-CORE-INSOLE.js/';
export const EXAMPLES_ROOT = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
export const DEFAULTS = {
  endpoint: 'https://kikyu.goatcounter.com/count',
  repos: { sdk: 'Orphe-OSS/ORPHE-CORE-INSOLE.js', examples: 'Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE' },
  privacyUrl: 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/privacy/',
  maxHits: 60, perGame: 50, totalResults: 500, issueUrlLimit: 2000,
};
export const KEYS = { results: 'orphe.site.results.v1', activity: 'orphe.site.activity.v1', optOut: 'orphe.site.optout', debug: 'orphe.site.debug' };
export const OUTCOMES = ['finish', 'win', 'lose', 'quit', 'timeout'];
export const EDGES = [0, 1, 10, 20, 50, 100, 200, 500, 1000, 10000, 100000, 1000000];
export const PAGE_IDS = ["gallery", "stats", "privacy", "play", "other", "hub", "terminal", "motion-basics", "visualize", "sensor-dashboard", "udon", "light", "coretoolkit-starter", "foot-angle", "pronation", "airwalker", "pose", "oh1", "sensor-calibration", "gesture-demo", "game-hurdle", "game-super-hurdle", "game-super-start", "game-super-relay", "game-super-adventure", "game-super-jump", "game-super-boxing", "game-sprint-100m-vs", "game-hurdle-400m-vs", "moveyourfeet", "game-pingpong", "game-super-pingpong", "drum-test", "orphe-piano", "game-boxing", "game-ddr", "core-time-sync", "game-mario", "game-pk", "game-rhythm", "game-shooting", "game-shooting2", "workshop-07", "p5-orphe-fsr-visualise-0327-submit", "showcase", "exhibition", "calibrated-pressure", "step-analysis", "gait-report", "fifo-guide", "fifo-vs-realtime", "lab-recorder", "insole-core-combo", "balance-sway", "balance-tuner", "hula-motion-sonifier", "music-shoe", "device-test", "quaternion-validation", "data-modes", "game-hurdle-vs", "game-hurdle-vs-advance", "game-hurdle-2d-vs", "asset-kit", "asset-kit-starters-sprint", "asset-kit-starters-gym-jump", "asset-kit-starters-future-step", "asset-kit-lineup", "music-shoe-lab", "sdk-home", "sdk-start", "sdk-develop", "sdk-workshop", "sdk-research", "sdk-sample-data", "sdk-404", "sdk-stats", "sdk-privacy", "sdk-docs", "sdk-other", "sdk-docs-getting-started-electron", "sdk-docs-getting-started-p5", "sdk-docs-getting-started-led", "sdk-docs-getting-started-vscode", "sdk-docs-shoelace-mount-guide", "sdk-docs-getting-started-coretoolkit"];
// Play events of the examples, then the fixed click labels of the SDK site pages. Any other name is counted as 'custom'.
export const EVENT_NAMES = ['tutorial-step', 'ready', 'start', 'restart', 'pause', 'resume', 'custom',
  'link', 'door', 'toc', 'card', 'cta', 'tab', 'checklist', 'code-copy', 'home', 'github', 'api', 'feedback-open', 'hero-demo', 'example-open', 'run-sample',
  'home-terminal', 'home-sample-data', 'home-code', 'home-gallery', 'product-core', 'product-insole', 'shop-core', 'shop-insole', 'build-hello', 'start-connect', 'start-check-core', 'start-check-insole', 'start-dashboard', 'start-help',
  'workshop-prepare', 'workshop-plan', 'workshop-hub', 'workshop-help', 'research-sample', 'research-replay', 'research-record', 'research-help', 'research-data-terms',
  'sample-link', 'sample-source', 'sample-download',
  // Fixed labels of the examples site: gallery, play hub, asset kit and the measuring pages.
  'gallery-open', 'gallery-filter', 'gallery-search', 'gallery-language', 'play-course-select', 'play-next', 'play-language', 'play-connection-share', 'play-progress-reset', 'play-stop-open',
  'kiosk-on', 'kiosk-auto-return', 'asset-view', 'asset-export', 'audio-start', 'calibration-read', 'export-csv', 'measure-start', 'measure-done', 'mode-change', 'record-saved'];
// Compared in lower case. The second line is the result keys the examples already record (two-player and per-side keys included).
export const METRIC_NAMES = ['score', 'durations', 'duration', 'times', 'time', 'distance', 'hits', 'misses', 'accuracy', 'combo', 'rounds', 'steps', 'height', 'speed',
  'distancem', 'drops', 'enemiesremaining', 'lefthits', 'leftscore', 'lowerhits', 'maxcombo', 'missilesremaining', 'p1hits', 'p1rank', 'p1score', 'p1steps', 'p1times',
  'p2hits', 'p2rank', 'p2score', 'p2steps', 'p2times', 'penaltys', 'rally', 'rank', 'reactionms', 'righthits', 'rightscore', 'shots', 'upperhits', 'winner', 'winnertimes'];
export const OUTBOUND_HOSTS = ['github.com', 'orphe.io', 'www.orphe.io', 'shop.orphe.io', 'www.goatcounter.com'];
