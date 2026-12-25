var OrpheSiteModule = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// src/toolkit/site/constants.ts
	var VERSION = "0.6.0";
	var SDK_ROOT = "/ORPHE-CORE-INSOLE.js/";
	var EXAMPLES_ROOT = "/ORPHE-CORE-INSOLE.js-EXAMPLE/";
	var DEFAULTS = {
		endpoint: "https://kikyu.goatcounter.com/count",
		repos: {
			sdk: "Orphe-OSS/ORPHE-CORE-INSOLE.js",
			examples: "Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE"
		},
		privacyUrl: "https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/privacy/",
		maxHits: 60,
		perGame: 50,
		totalResults: 500,
		issueUrlLimit: 2e3
	};
	var KEYS = {
		results: "orphe.site.results.v1",
		activity: "orphe.site.activity.v1",
		optOut: "orphe.site.optout",
		debug: "orphe.site.debug"
	};
	var OUTCOMES = [
		"finish",
		"win",
		"lose",
		"quit",
		"timeout"
	];
	var EDGES = [
		0,
		1,
		10,
		20,
		50,
		100,
		200,
		500,
		1e3,
		1e4,
		1e5,
		1e6
	];
	var PAGE_IDS = [
		"gallery",
		"stats",
		"privacy",
		"play",
		"other",
		"hub",
		"terminal",
		"motion-basics",
		"visualize",
		"sensor-dashboard",
		"udon",
		"light",
		"coretoolkit-starter",
		"foot-angle",
		"pronation",
		"airwalker",
		"pose",
		"oh1",
		"sensor-calibration",
		"gesture-demo",
		"game-hurdle",
		"game-super-hurdle",
		"game-super-start",
		"game-super-relay",
		"game-super-adventure",
		"game-super-jump",
		"game-super-boxing",
		"game-sprint-100m-vs",
		"game-hurdle-400m-vs",
		"moveyourfeet",
		"game-pingpong",
		"game-super-pingpong",
		"drum-test",
		"orphe-piano",
		"game-boxing",
		"game-ddr",
		"core-time-sync",
		"game-mario",
		"game-pk",
		"game-rhythm",
		"game-shooting",
		"game-shooting2",
		"workshop-07",
		"p5-orphe-fsr-visualise-0327-submit",
		"showcase",
		"exhibition",
		"calibrated-pressure",
		"step-analysis",
		"gait-report",
		"fifo-guide",
		"fifo-vs-realtime",
		"lab-recorder",
		"insole-core-combo",
		"balance-sway",
		"balance-tuner",
		"hula-motion-sonifier",
		"music-shoe",
		"device-test",
		"quaternion-validation",
		"data-modes",
		"game-hurdle-vs",
		"game-hurdle-vs-advance",
		"game-hurdle-2d-vs",
		"asset-kit",
		"asset-kit-starters-sprint",
		"asset-kit-starters-gym-jump",
		"asset-kit-starters-future-step",
		"asset-kit-lineup",
		"music-shoe-lab",
		"sdk-home",
		"sdk-start",
		"sdk-develop",
		"sdk-workshop",
		"sdk-research",
		"sdk-sample-data",
		"sdk-404",
		"sdk-stats",
		"sdk-privacy",
		"sdk-docs",
		"sdk-other",
		"sdk-docs-getting-started-electron",
		"sdk-docs-getting-started-p5",
		"sdk-docs-getting-started-led",
		"sdk-docs-getting-started-vscode",
		"sdk-docs-shoelace-mount-guide",
		"sdk-docs-getting-started-coretoolkit"
	];
	var EVENT_NAMES = [
		"tutorial-step",
		"ready",
		"start",
		"restart",
		"pause",
		"resume",
		"custom",
		"link",
		"door",
		"toc",
		"card",
		"cta",
		"tab",
		"checklist",
		"code-copy",
		"home",
		"github",
		"api",
		"feedback-open",
		"hero-demo",
		"example-open",
		"run-sample",
		"home-terminal",
		"home-sample-data",
		"home-code",
		"build-hello",
		"start-connect",
		"start-check-core",
		"start-check-insole",
		"start-dashboard",
		"start-help",
		"workshop-prepare",
		"workshop-plan",
		"workshop-hub",
		"workshop-help",
		"research-sample",
		"research-replay",
		"research-record",
		"research-help",
		"research-data-terms",
		"sample-link",
		"sample-source",
		"sample-download",
		"gallery-open",
		"gallery-filter",
		"gallery-search",
		"gallery-language",
		"play-course-select",
		"play-next",
		"play-language",
		"play-connection-share",
		"play-progress-reset",
		"play-stop-open",
		"kiosk-on",
		"kiosk-auto-return",
		"asset-view",
		"asset-export",
		"audio-start",
		"calibration-read",
		"export-csv",
		"measure-start",
		"measure-done",
		"mode-change",
		"record-saved"
	];
	var METRIC_NAMES = [
		"score",
		"durations",
		"duration",
		"times",
		"time",
		"distance",
		"hits",
		"misses",
		"accuracy",
		"combo",
		"rounds",
		"steps",
		"height",
		"speed",
		"distancem",
		"drops",
		"enemiesremaining",
		"lefthits",
		"leftscore",
		"lowerhits",
		"maxcombo",
		"missilesremaining",
		"p1hits",
		"p1rank",
		"p1score",
		"p1steps",
		"p1times",
		"p2hits",
		"p2rank",
		"p2score",
		"p2steps",
		"p2times",
		"penaltys",
		"rally",
		"rank",
		"reactionms",
		"righthits",
		"rightscore",
		"shots",
		"upperhits",
		"winner",
		"winnertimes"
	];
	var OUTBOUND_HOSTS = [
		"github.com",
		"orphe.io",
		"www.orphe.io",
		"www.goatcounter.com"
	];
	// src/toolkit/site/logic.ts
	function record(value) {
		return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
	}
	function safe(fn, fallback) {
		return (...args) => {
			try {
				return fn(...args);
			} catch {
				return fallback;
			}
		};
	}
	function slug(value) {
		return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,63}$/i.test(value) && !/^(constructor|prototype|__proto__)$/i.test(value) ? value.toLowerCase() : "";
	}
	function finite(value) {
		return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= 0xe8d4a51000;
	}
	function publicPage(id) {
		return PAGE_IDS.includes(id) ? id : id.startsWith("sdk-") ? "sdk-other" : "other";
	}
	function language(query, data, html, stored) {
		for (const value of [
			query,
			data,
			stored,
			html
		]) if (typeof value === "string" && /^(ja|en)(-|$)/i.test(value)) return value.slice(0, 2).toLowerCase();
		return "ja";
	}
	function pageIdentity(href, script, site, explicit, root) {
		const current = new URL(href), base = root ?? new URL("../../", script).pathname;
		const parts = (current.pathname.startsWith(base) ? current.pathname.slice(base.length) : "").replace(/(?:^|\/)index\.html$/i, "").replace(/\.html$/i, "").split("/").filter(Boolean);
		if (/^(en|ja)$/i.test(parts[0] || "")) parts.shift();
		const id = slug(explicit) || slug(parts.join("-")) || (parts.length ? "other" : site === "sdk" ? "home" : "gallery");
		return site === "sdk" && !id.startsWith("sdk-") ? "sdk-" + id : id;
	}
	function countURL(p, event, random, endpoint = DEFAULTS.endpoint) {
		return endpoint + "?p=" + encodeURIComponent(p) + "&t=" + encodeURIComponent(p) + "&e=" + (event ? "true" : "false") + "&ns=true&r=&rnd=" + random;
	}
	function bucket(value, edges) {
		if (!finite(value)) return null;
		const bounds = Array.isArray(edges) && edges.length > 0 && edges.length <= 24 && edges.every((n, i) => finite(n) && (i === 0 || n > edges[i - 1])) ? edges : EDGES;
		const label = (n) => String(n).replace(/-/g, "neg").replace(/\./g, "p");
		if (value < bounds[0]) return "lt-" + label(bounds[0]);
		for (let i = 1; i < bounds.length; i++) if (value < bounds[i]) return label(bounds[i - 1]) + "-lt-" + label(bounds[i]);
		return label(bounds[bounds.length - 1]) + "-plus";
	}
	function path(type, rawPage, rawAction, detail) {
		const page = slug(rawPage);
		if (!page) return null;
		if (type === "err") return "err/" + page;
		if (type === "out") return typeof rawAction === "string" && /^[a-z0-9.-]{1,253}$/.test(rawAction) ? "out/" + page + "/" + rawAction : null;
		const action = slug(rawAction);
		if (!action) return null;
		if (type === "door" && ![
			"start",
			"play",
			"build"
		].includes(action)) return null;
		if (type === "ble" && ![
			"attempt",
			"ok",
			"cancel",
			"fail",
			"unsupported"
		].includes(action)) return null;
		if (type === "feedback" && ![
			"open",
			"github",
			"copy",
			"form"
		].includes(action)) return null;
		if (![
			"ev",
			"door",
			"ble",
			"result",
			"feedback"
		].includes(type) || detail != null && !slug(detail)) return null;
		return type + "/" + page + "/" + action + (detail ? "/" + slug(detail) : "");
	}
	function limiter(max) {
		const seen = Object.create(null);
		let count = 0;
		return (key, now, occurrence) => {
			if (count >= max || !occurrence && seen[key] !== void 0 && now - seen[key] < 1e3) return false;
			seen[key] = now;
			count++;
			return true;
		};
	}
	function safeProps(input) {
		const out = {}, values = record(input);
		Object.keys(values).slice(0, 8).forEach((key) => {
			if (!slug(key) || /device|serial|mac|email|user|name|id$/i.test(key)) return;
			const value = values[key];
			if (finite(value) || typeof value === "boolean") out[key] = value;
		});
		return out;
	}
	function validateResult(raw, page, now) {
		if (!raw || typeof raw !== "object") return null;
		const input = record(raw), game = slug(input.game || page), outcome = input.outcome || "finish";
		if (!game || typeof outcome !== "string" || !OUTCOMES.includes(outcome)) return null;
		const metrics = {}, buckets = {};
		const rawMetrics = record(input.metrics), rawBuckets = record(input.buckets);
		Object.keys(rawMetrics).slice(0, 32).forEach((key) => {
			const name = slug(key), n = rawMetrics[key];
			if (!name || /device|serial|mac|email|user|name|id$/.test(name) || !finite(n) || Object.keys(metrics).length >= 12) return;
			metrics[key] = n;
			buckets[key] = bucket(n, rawBuckets[key]);
		});
		const result = {
			game,
			outcome,
			metrics,
			buckets,
			at: now
		};
		if (slug(input.mode)) result.mode = slug(input.mode);
		return result;
	}
	function capHistory(items, perGame, total) {
		const counts = Object.create(null), out = [];
		(Array.isArray(items) ? items : []).slice(0, 5e3).sort((a, b) => Number(record(b).at || 0) - Number(record(a).at || 0)).forEach((raw) => {
			const item = record(raw);
			if (typeof item.at !== "number" || !Number.isFinite(item.at) || item.at < 0 || item.at > 864e13) return;
			const clean = validateResult(item, "", item.at);
			if (!clean) return;
			const buckets = record(item.buckets);
			Object.keys(clean.buckets).forEach((key) => {
				if (slug(buckets[key])) clean.buckets[key] = buckets[key];
			});
			if ((counts[clean.game] || 0) >= perGame || out.length >= total) return;
			counts[clean.game] = (counts[clean.game] || 0) + 1;
			out.push(clean);
		});
		return out;
	}
	function wellFormed(value) {
		return String(value).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, (s) => s.length === 2 ? s : "�");
	}
	function validRepo(repo) {
		return typeof repo === "string" && /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i.test(repo) && !repo.endsWith("/..") && !repo.endsWith("/.") ? repo : "";
	}
	function issueURL(repo, title, body, limit = DEFAULTS.issueUrlLimit) {
		repo = repo === "sdk" || repo === "examples" ? DEFAULTS.repos[repo] : validRepo(repo);
		if (!repo) return {
			url: "",
			truncated: false
		};
		const base = "https://github.com/" + repo + "/issues/new?title=" + encodeURIComponent(wellFormed(wellFormed(title).slice(0, 100))) + "&body=";
		const text = wellFormed(body), suffix = "\n\n[Report shortened. Use Copy for the full report.]";
		if ((base + encodeURIComponent(text)).length <= limit) return {
			url: base + encodeURIComponent(text),
			truncated: false
		};
		let lo = 0, hi = text.length;
		while (lo < hi) {
			const mid = Math.ceil((lo + hi) / 2);
			if ((base + encodeURIComponent(wellFormed(text.slice(0, mid)) + suffix)).length <= limit) lo = mid;
			else hi = mid - 1;
		}
		return {
			url: base + encodeURIComponent(wellFormed(text.slice(0, lo)) + suffix),
			truncated: true
		};
	}
	function aggregate(rows) {
		const pages = Object.create(null), games = Object.create(null);
		const page = (id) => pages[id] || (pages[id] = {
			page: id,
			views: 0,
			doors: {
				start: 0,
				play: 0,
				build: 0
			},
			attempts: 0,
			ok: 0,
			cancel: 0,
			fail: 0,
			unsupported: 0,
			feedback: 0,
			errors: 0
		});
		for (const row of rows || []) {
			const p = String(row.path || "").toLowerCase(), n = row.count, bits = p.split("/");
			if (!finite(n) || n < 0) continue;
			if (/^\/(examples|sdk)\/[a-z0-9-]+$/.test(p)) {
				page(bits[2]).views += n;
				continue;
			}
			const id = bits[1];
			if (!slug(id)) continue;
			if (bits[0] === "result") {
				const item = games[id] || (games[id] = {
					game: id,
					plays: 0,
					outcomes: {
						finish: 0,
						win: 0,
						lose: 0,
						quit: 0,
						timeout: 0
					},
					histograms: {}
				});
				if (bits.length === 3 && OUTCOMES.includes(bits[2])) {
					item.plays += n;
					item.outcomes[bits[2]] += n;
				}
				if (bits.length === 4 && slug(bits[2]) && slug(bits[3])) {
					const hist = item.histograms[bits[2]] || (item.histograms[bits[2]] = {});
					hist[bits[3]] = (hist[bits[3]] || 0) + n;
				}
				continue;
			}
			if (![
				"door",
				"ble",
				"feedback",
				"err"
			].includes(bits[0])) continue;
			const item = page(id);
			if (bits[0] === "door" && [
				"start",
				"play",
				"build"
			].includes(bits[2])) item.doors[bits[2]] += n;
			if (bits[0] === "ble") {
				if (bits[2] === "attempt") item.attempts += n;
				else if ([
					"ok",
					"cancel",
					"fail",
					"unsupported"
				].includes(bits[2])) item[bits[2]] += n;
			}
			if (bits[0] === "feedback" && bits[2] === "open") item.feedback += n;
			if (bits[0] === "err") item.errors += n;
		}
		return {
			pages: Object.keys(pages).sort().map((key) => {
				const p = pages[key];
				p.connectionRate = p.attempts ? p.ok / p.attempts : null;
				return p;
			}),
			games: Object.keys(games).sort().map((key) => games[key])
		};
	}
	// src/toolkit/site/config.ts
	function isOfficial(url) {
		return url.hostname === "orphe-oss.github.io" && (url.pathname.startsWith("/ORPHE-CORE-INSOLE.js/") || url.pathname.startsWith("/ORPHE-CORE-INSOLE.js-EXAMPLE/"));
	}
	function httpsURL(value, allowQuery = false) {
		if (typeof value !== "string" || value.length > 2e3) return "";
		try {
			const u = new URL(value);
			return u.protocol === "https:" && !u.username && !u.password && !u.hash && (allowQuery || !u.search) ? value : "";
		} catch {
			return "";
		}
	}
	function mergeConfig(before, after) {
		const merged = {
			...before,
			...after
		};
		if (before.feedback && after.feedback) merged.feedback = {
			...before.feedback,
			...after.feedback
		};
		if (before.analytics && after.analytics) merged.analytics = {
			...before.analytics,
			...after.analytics
		};
		return merged;
	}
	function resolveConfig(url, config) {
		const official = isOfficial(url), isSDK = url.pathname.startsWith(SDK_ROOT);
		const requestedSite = slug(config.site);
		const site = official ? requestedSite === "sdk" || requestedSite === "examples" ? requestedSite : isSDK ? "sdk" : "examples" : requestedSite || "examples";
		const root = isSDK ? SDK_ROOT : url.pathname.startsWith("/ORPHE-CORE-INSOLE.js-EXAMPLE/") ? EXAMPLES_ROOT : "/";
		const page = pageIdentity(url.href, url.href, site, config.page, root);
		const pathLanguage = /^(en|ja)(?:\/|$)/i.exec(url.pathname.slice(root.length))?.[1] || "";
		const feedback = config.feedback === false ? false : {
			repo: validRepo(config.feedback?.repo ?? (official ? DEFAULTS.repos[isSDK ? "sdk" : "examples"] : "")),
			formUrl: httpsURL(config.feedback?.formUrl, true),
			endpoint: httpsURL(config.feedback?.endpoint),
			button: config.feedback?.button === "hidden" ? "hidden" : "auto"
		};
		return {
			enabled: config.enabled === true || (config.enabled === void 0 || config.enabled === "auto") && official,
			official,
			site,
			page,
			pathLanguage,
			lang: config.lang === "ja" || config.lang === "en" ? config.lang : "auto",
			analytics: config.analytics === false ? "" : httpsURL(config.analytics?.endpoint ?? (official ? DEFAULTS.endpoint : "")),
			results: config.results !== false,
			feedback,
			privacyUrl: httpsURL(config.privacyUrl ?? (official ? DEFAULTS.privacyUrl : ""), true)
		};
	}
	function scriptConfig(tag) {
		if (!tag) return {};
		const get = (key) => tag.getAttribute(key) || void 0;
		return {
			page: get("data-page"),
			site: get("data-site"),
			lang: get("data-lang"),
			feedback: get("data-feedback-button") === "hidden" ? { button: "hidden" } : void 0
		};
	}
	function readQueue(value) {
		const queue = record(value).q;
		return Array.isArray(queue) ? queue.slice(0, 60).filter(Array.isArray) : [];
	}
	// src/toolkit/site/analytics.ts
	function analytics(w, config, store, debug, debugEnabled) {
		const allow = limiter(DEFAULTS.maxHits), events = [];
		const hit = safe((p, event = true, props) => {
			if (!config().enabled || !p || !allow(p, Date.now(), /^(result|ble)\//.test(p))) return false;
			const blocked = store.optedOut(), entry = {
				path: p,
				event,
				at: Date.now(),
				optedOut: blocked,
				sent: false
			};
			if (props && Object.keys(props).length) entry.props = props;
			events.push(p);
			if (events.length > 20) events.shift();
			if (!blocked) store.count(p);
			if (!blocked && config().analytics && typeof w.fetch === "function") try {
				const pending = w.fetch(countURL(p, event, Math.random().toString(36).slice(2), config().analytics), {
					mode: "no-cors",
					credentials: "omit",
					referrerPolicy: "no-referrer",
					keepalive: true,
					redirect: "error"
				});
				Promise.resolve(pending).catch(() => {});
				entry.sent = true;
			} catch {}
			if (debugEnabled) {
				debug.hits.push(entry);
				try {
					w.console.info("[OrpheSite]", entry);
				} catch {}
			}
			return true;
		}, false);
		return {
			hit,
			events,
			send: safe((type, action, detail, id, props) => hit(path(type, publicPage(id || config().page), action, detail), true, props), false)
		};
	}
	// src/toolkit/site/storage.ts
	function storage(w) {
		const read = (key, fallback) => {
			try {
				const raw = w.localStorage.getItem(key);
				return raw === null ? fallback : JSON.parse(raw);
			} catch {
				return fallback;
			}
		};
		const write = (key, value) => {
			try {
				w.localStorage.setItem(key, JSON.stringify(value));
				return true;
			} catch {
				return false;
			}
		};
		const legacy = () => {
			try {
				return w.localStorage.getItem("skipgc") === "t";
			} catch {
				return false;
			}
		};
		let memoryOut = read(KEYS.optOut, false) === true, dirty = false;
		let history = capHistory(read(KEYS.results, []), DEFAULTS.perGame, DEFAULTS.totalResults);
		const cleanActivity = (raw) => {
			const result = {};
			for (const [key, count] of Object.entries(record(raw)).slice(0, 500)) if (key.length <= 200 && !/constructor|prototype|__proto__/.test(key) && finite(count) && count >= 0) result[key] = Math.min(1e9, count);
			return result;
		};
		let activity = cleanActivity(read(KEYS.activity, {}));
		const optedOut = () => w.navigator.globalPrivacyControl === true || memoryOut || read(KEYS.optOut, false) === true || legacy();
		const refresh = () => {
			if (!dirty) history = capHistory(read(KEYS.results, history), DEFAULTS.perGame, DEFAULTS.totalResults);
			return history;
		};
		return {
			read,
			write,
			optedOut,
			refresh,
			optOut(value) {
				if (typeof value === "boolean") {
					memoryOut = value;
					write(KEYS.optOut, value);
					if (!value && legacy()) try {
						w.localStorage.removeItem("skipgc");
					} catch {}
				}
				return optedOut();
			},
			language() {
				try {
					return w.localStorage.getItem("orphe-core-insole-examples-language") || "";
				} catch {
					return "";
				}
			},
			changed(key) {
				if (key === KEYS.optOut || key === null) memoryOut = read(KEYS.optOut, false) === true;
				if (key === KEYS.activity || key === null) activity = cleanActivity(read(KEYS.activity, {}));
			},
			add(result) {
				history = capHistory([result, ...refresh()], DEFAULTS.perGame, DEFAULTS.totalResults);
				dirty = !write(KEYS.results, history);
			},
			count(p) {
				if (optedOut()) return;
				if (Object.keys(activity).length < 500 || Object.hasOwn(activity, p)) activity[p] = Math.min(1e9, (activity[p] || 0) + 1);
				write(KEYS.activity, activity);
			},
			clear() {
				history = [];
				activity = {};
				const a = write(KEYS.results, []), b = write(KEYS.activity, {});
				dirty = !a;
				return a && b;
			},
			stats() {
				const rows = Object.keys(activity).filter((p) => !p.startsWith("result/")).map((p) => ({
					path: p,
					count: activity[p]
				}));
				refresh().forEach((r) => {
					rows.push({
						path: path("result", r.game, r.outcome),
						count: 1
					});
					Object.keys(r.buckets).forEach((metric) => rows.push({
						path: path("result", r.game, metric, r.buckets[metric]),
						count: 1
					}));
				});
				return aggregate(rows);
			}
		};
	}
	// src/toolkit/site/styles.ts
	function styles() {
		return ":host{all:initial!important}#orphe-sk-root{position:fixed;top:0;left:0;width:0;height:0;overflow:visible;z-index:1000;pointer-events:none;--bg:#04060f;--bg-2:#0a0f1f;--ink:#f4f7ff;--soft:#c9d4ea;--mute:#9fb0d0;--line:rgba(255,255,255,.14);--line-2:rgba(255,255,255,.3);--panel:rgba(255,255,255,.04);--cyan:#22e3ff;--lime:#b6ff3c;--pink:#ff6b8f;--grad:linear-gradient(90deg,var(--cyan),var(--lime));--display:\"Bebas Neue\",\"Arial Narrow\",Impact,sans-serif;--body:\"Noto Sans JP\",\"Hiragino Sans\",\"Hiragino Kaku Gothic ProN\",\"Yu Gothic UI\",Meiryo,system-ui,sans-serif;--mono:\"JetBrains Mono\",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink);font:400 15px/1.65 var(--body);text-align:left;color-scheme:dark}#orphe-sk-root *,#orphe-sk-root *::before,#orphe-sk-root *::after{box-sizing:border-box}#orphe-sk-root [hidden]{display:none!important}#orphe-sk-root button,#orphe-sk-root a,#orphe-sk-root select,#orphe-sk-root textarea{font:inherit;color:var(--ink);letter-spacing:normal;text-transform:none}#orphe-sk-root button,#orphe-sk-root a{display:inline-flex;justify-content:center;align-items:center;min-height:44px;padding:9px 16px;border:1px solid var(--line-2);border-radius:8px;background:var(--bg-2);cursor:pointer;text-decoration:none;line-height:1.5;margin:0;box-shadow:none;width:auto;height:auto;flex:none}#orphe-sk-root :focus-visible{outline:3px solid var(--cyan)!important;outline-offset:3px}#orphe-sk-root button:hover,#orphe-sk-root a:hover{border-color:var(--cyan)}#orphe-sk-root .orphe-sk-float{pointer-events:auto;position:fixed;z-index:2147483001;max-width:calc(100vw - 32px);font-size:13px;font-weight:700;border-radius:999px;transform:scale(var(--orphe-sk-scale,1));box-shadow:0 2px 16px #0008}#orphe-sk-root [data-corner^=\"bottom\"]{bottom:max(calc(16px * var(--orphe-sk-scale,1)),env(safe-area-inset-bottom));transform-origin:bottom right}#orphe-sk-root [data-corner^=\"top\"]{top:max(calc(16px * var(--orphe-sk-scale,1)),env(safe-area-inset-top));transform-origin:top right}#orphe-sk-root [data-corner$=\"right\"]{right:max(calc(16px * var(--orphe-sk-scale,1)),env(safe-area-inset-right))}#orphe-sk-root [data-corner$=\"left\"]{left:max(calc(16px * var(--orphe-sk-scale,1)),env(safe-area-inset-left));transform-origin:bottom left}#orphe-sk-root [data-corner=\"top-left\"]{transform-origin:top left}#orphe-sk-root .orphe-sk-overlay{margin:0;border:0;max-width:none;max-height:none;color:var(--ink);font:inherit;pointer-events:auto;position:fixed;top:0;left:0;width:var(--orphe-sk-width,100vw);height:var(--orphe-sk-height,100vh);transform:scale(var(--orphe-sk-scale,1));transform-origin:top left;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:#04060fdd;isolation:isolate}#orphe-sk-root .orphe-sk-dialog{display:block;position:relative;width:100%;max-width:640px;max-height:calc(var(--orphe-sk-height,100vh) - 32px);overflow:auto;overscroll-behavior:contain;padding:24px;background:var(--bg-2);border:1px solid var(--line-2);border-radius:16px;box-shadow:0 20px 100px #0008}#orphe-sk-root .orphe-sk-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}#orphe-sk-root h2{font:700 24px/1.4 var(--body);color:var(--ink);margin:0;padding:0;border:0}#orphe-sk-root .orphe-sk-head button{min-width:44px;width:44px;flex:0 0 44px;font-size:24px;padding:0}#orphe-sk-root p{margin:12px 0}#orphe-sk-root .orphe-sk-note{color:var(--soft);font-size:13px;line-height:1.7}#orphe-sk-root label{display:block;font-weight:700;margin:16px 0 6px;color:var(--ink)}#orphe-sk-root select,#orphe-sk-root textarea{display:block;width:100%;min-height:44px;border:1px solid var(--line-2);border-radius:6px;padding:10px;background:var(--bg);resize:vertical;font-size:16px;line-height:1.5;margin:0}#orphe-sk-root #orphe-sk-context{font:14px/1.7 var(--mono)}#orphe-sk-root .orphe-sk-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}#orphe-sk-root .orphe-sk-primary{background:var(--grad);color:var(--bg);font-weight:800;border-color:transparent}#orphe-sk-root .orphe-sk-privacy{background:transparent;border:0;color:var(--mute);padding:4px 0}#orphe-sk-root[data-compact=\"true\"] .orphe-sk-overlay{padding:8px}#orphe-sk-root[data-compact=\"true\"] .orphe-sk-dialog{padding:16px;max-height:calc(var(--orphe-sk-height,100vh) - 16px)}#orphe-sk-root[data-compact=\"true\"] h2{font-size:20px}#orphe-sk-root[data-compact=\"true\"] .orphe-sk-actions>*{width:100%}@media(prefers-reduced-motion:reduce){#orphe-sk-root *{scroll-behavior:auto!important;animation:none!important;transition:none!important}}";
	}
	// src/toolkit/site/i18n.ts
	var strings = {
		s1: ["不具合・要望", "Feedback"],
		s2: ["不具合・要望を送る", "Share your feedback"],
		s3: ["閉じる", "Close"],
		s4: ["送信前に内容を確認できます。氏名やデバイス番号などは書かないでください。GitHub の投稿は公開されます。", "Review before sending. Do not include names or device identifiers. GitHub issues are public."],
		s5: ["このブラウザでは Bluetooth 接続を利用できません。PC・Android は Chrome / Edge、iOS は Bluefy で開いてください。", "Bluetooth is unavailable here. Open this page in Chrome / Edge on desktop or Android, or Bluefy on iOS."],
		s6: ["種類", "Kind"],
		s7: ["不具合", "Bug"],
		s8: ["要望", "Request"],
		s9: ["質問・その他", "Question / other"],
		s10: ["内容", "Message"],
		s11: ["報告に添える情報（編集・削除できます）", "Sent with your report (editable)"],
		s12: ["GitHub で報告する", "Report on GitHub"],
		s13: ["コピーする", "Copy"],
		s14: ["計測とプライバシー", "Measurement & privacy"],
		s15: ["GitHub のアカウントがない方は、全文をコピーして保存できます。コピーだけでは届きません。別の送付先は準備中です。", "No GitHub account? Copy and save the full report. Copying does not send it. Another contact route is not available yet."],
		s16: ["GitHub に渡す文は短くなります。全文は「コピーする」で保存できます。", "The GitHub prefill is shortened. Copy keeps the full report."],
		s17: ["GitHub で内容を確認してから投稿します。", "Review and submit on GitHub."],
		s18: ["全文をコピーしました。まだ送信されていません。", "Full report copied. It has not been sent."],
		s19: ["コピーできませんでした。下の全文を選択してコピーしてください。", "Copy was unavailable. Select and copy the full report below."],
		s20: ["コピー用の全文", "Full report to copy"],
		s21: ["フォームで送る", "Open report form"],
		s22: ["フォームを開けません。全文をコピーして保存してください。", "The form cannot be opened. Copy and save the report."],
		s23: ["送信する", "Send report"],
		s24: ["送信しています…", "Sending…"],
		s25: ["送信を確認できません。「コピーする」を使ってください。", "Delivery is unconfirmed. Please use Copy."],
		s26: ["送信しました。", "Report sent."],
		s27: ["送信を確認できません。「コピーする」を使ってください。", "Delivery is unconfirmed. Please use Copy."],
		contactAvailable: ["全文をコピーして保存するか、設定された送付先を利用できます。コピーだけでは届きません。", "Copy and save the full report, or use the configured contact route. Copying does not send it."]
	};
	function translate(lang, key) {
		return strings[key][lang === "en" ? 1 : 0];
	}
	// src/toolkit/site/feedback.ts
	function feedbackUI(ctx) {
		const { w, config, lang, setLanguage, diagnostics, optedOut, send, hasHeader, tag } = ctx;
		const d = w.document, page = () => config().page;
		const t = (key) => translate(lang(), key);
		let ui, hidden = true, ready = false, pendingOpen;
		let previousFocus, observer;
		const cleanup = [];
		const fieldCleanup = [];
		function guard(fn) {
			return safe(fn, void 0);
		}
		function attr(key) {
			return tag?.getAttribute(key) || d.body?.getAttribute(key) || d.documentElement.getAttribute(key) || "";
		}
		function el(name, cls = "", text = "", parent) {
			const e = d.createElement(name);
			if (cls) e.className = "orphe-sk-" + cls;
			if (text) e.textContent = text;
			parent?.appendChild(e);
			return e;
		}
		function on(target, type, fn, capture = false) {
			const listener = guard(fn);
			target.addEventListener(type, listener, capture);
			(target instanceof w.Node && ui?.dialog.contains(target) ? fieldCleanup : cleanup).push(() => target.removeEventListener(type, listener, capture));
		}
		function start() {
			if (ready || !config().enabled || !config().feedback) return;
			ready = true;
			buildUI();
			visibility();
			on(w, "load", visibility);
			on(w, "orphe-site-visibility", visibility);
			on(d, "pointerlockchange", visibility);
			on(d, "fullscreenchange", visibility);
			on(d, "webkitfullscreenchange", visibility);
			on(w, "resize", visibility);
			if (w.visualViewport) on(w.visualViewport, "resize", visibility);
			var observedLanguage = language(null, d.documentElement.getAttribute("data-lang"), d.documentElement.lang, null);
			if (w.MutationObserver) {
				observer = new w.MutationObserver(guard(function() {
					var next = language(null, d.documentElement.getAttribute("data-lang"), d.documentElement.lang, null);
					if (next !== observedLanguage) {
						observedLanguage = next;
						setLanguage(next);
					}
					visibility();
				}));
				observer.observe(d.documentElement, {
					attributes: true,
					attributeFilter: ["lang", "data-lang"]
				});
			}
			if (pendingOpen) {
				openDialog(pendingOpen);
				pendingOpen = void 0;
			}
			guard(function() {
				if (w.parent !== w && w.parent.OrpheSite) w.parent.dispatchEvent(new w.parent.Event("orphe-site-visibility"));
			})();
			on(d, "load", function(event) {
				if (event.target?.tagName === "IFRAME") visibility();
			}, true);
		}
		function parentHasButton() {
			try {
				return w.parent !== w && w.parent.OrpheSite && !!w.parent.OrpheSite?.feedback;
			} catch (_) {
				return false;
			}
		}
		function visibility() {
			if (!ui) return;
			const feedback = config().feedback;
			if (feedback && feedback.button !== "hidden" && !hasHeader()) {
				if (!ui.button.isConnected) ui.root.appendChild(ui.button);
			} else ui.button.remove();
			var full = d.fullscreenElement || d.webkitFullscreenElement;
			try {
				if (w.parent !== w) full = full || w.parent.document.fullscreenElement || w.parent.document.webkitFullscreenElement;
			} catch (_) {}
			var screenWidth = w.screen && w.screen.width || w.innerWidth;
			var scale = screenWidth < 600 ? Math.max(1, w.innerWidth / screenWidth) : 1;
			ui.root.style.setProperty("--orphe-sk-scale", String(scale));
			ui.root.style.setProperty("--orphe-sk-width", w.innerWidth / scale + "px");
			ui.root.style.setProperty("--orphe-sk-height", w.innerHeight / scale + "px");
			ui.root.setAttribute("data-compact", w.innerWidth / scale <= 480 ? "true" : "false");
			ui.button.hidden = hidden || !config().enabled || !feedback || feedback.button === "hidden" || hasHeader() || attr("data-feedback") === "off" || !!full || !!d.pointerLockElement || !!parentHasButton() || !!d.querySelector(".modal.show,[role=\"dialog\"][aria-modal=\"true\"]");
			ui.root.lang = lang();
			ui.button.textContent = t("s1");
			var corner = attr("data-feedback-position") || "bottom-right";
			if (!/^(top|bottom)-(left|right)$/.test(corner)) corner = "bottom-right";
			if (corner === (d.body.getAttribute("data-home-button") || "top-left")) corner = corner.replace("right", "LEFT").replace("left", "right").replace("LEFT", "left");
			ui.button.setAttribute("data-corner", corner);
			avoidControls(corner);
			if (!ui.button.hidden) {
				var r = ui.button.getBoundingClientRect();
				ui.button.hidden = Array.prototype.some.call(d.querySelectorAll("canvas,iframe"), function(node) {
					var q = node.getBoundingClientRect();
					return q.width && q.height && q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom;
				});
			}
			if ((full || d.pointerLockElement) && !ui.overlay.hidden) closeDialog();
			Array.prototype.forEach.call(d.querySelectorAll("iframe"), guard(function(frame) {
				if (frame.contentWindow?.OrpheSite) frame.contentWindow?.dispatchEvent(new w.Event("orphe-site-visibility"));
			}));
		}
		function avoidControls(corner) {
			if (!ui) return;
			var button = ui.button;
			button.style.removeProperty("top");
			button.style.removeProperty("bottom");
			if (button.hidden) return;
			var obstacles = [], seen = [];
			Array.prototype.slice.call(d.querySelectorAll("button,a[href],input,select,textarea,label,[role=\"button\"]"), 0, 500).forEach(function(control) {
				if (ui.root.contains(control)) return;
				var rect = control.getBoundingClientRect();
				if (!rect.width || !rect.height) return;
				var node = control, fixed = null;
				while (node && node !== d.body) {
					var css = w.getComputedStyle(node);
					if (css.visibility === "hidden" || css.display === "none" || Number(css.opacity) === 0) return;
					if (css.position === "fixed") {
						fixed = node;
						break;
					}
					node = node.parentElement;
				}
				if (!fixed) {
					obstacles.push(rect);
					return;
				}
				if (seen.indexOf(fixed) >= 0) return;
				var bound = fixed.getBoundingClientRect();
				if (bound.height > w.innerHeight * .4) bound = rect;
				else seen.push(fixed);
				obstacles.push(bound);
			});
			var scale = Number(ui.root.style.getPropertyValue("--orphe-sk-scale")) || 1, bottom = corner.indexOf("bottom") === 0;
			for (var i = 0; i < 6; i++) {
				var r = button.getBoundingClientRect(), next = null;
				obstacles.forEach(function(q) {
					if (q.width && q.height && q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom) {
						var y = bottom ? w.innerHeight - q.top + 8 * scale : q.bottom + 8 * scale;
						if (y + r.height < w.innerHeight - 8 * scale) next = next === null ? y : Math.max(next, y);
					}
				});
				if (next === null) break;
				button.style[bottom ? "bottom" : "top"] = next + "px";
			}
		}
		function buildUI() {
			var host = el("div");
			host.id = "orphe-site-kit";
			d.documentElement.appendChild(host);
			var scope = host.attachShadow({ mode: "open" });
			var root = el("div", "", "", scope);
			root.id = "orphe-sk-root";
			var style = el("style", "", "", scope);
			style.textContent = styles();
			var button = el("button", "float");
			button.hidden = true;
			button.type = "button";
			button.setAttribute("aria-haspopup", "dialog");
			var overlay = el("dialog", "overlay", "", root);
			overlay.hidden = true;
			overlay.setAttribute("aria-labelledby", "orphe-sk-title");
			var dialog = el("section", "dialog", "", overlay);
			dialog.tabIndex = -1;
			ui = {
				host,
				scope,
				root,
				button,
				overlay,
				dialog
			};
			on(button, "click", function() {
				openDialog({});
			});
			on(overlay, "click", function(event) {
				if (event.target === overlay) closeDialog();
				event.stopPropagation();
			});
			[
				"keydown",
				"keyup",
				"keypress"
			].forEach(function(type) {
				on(overlay, type, function(event) {
					if (overlay.hidden) return;
					if (type === "keydown" && event.key === "Escape") {
						event.preventDefault();
						closeDialog();
					}
					if (type === "keydown" && event.key === "Tab") {
						var focusable = dialog.querySelectorAll("button:not([disabled]),a[href],input,textarea,select"), first = focusable[0], last = focusable[focusable.length - 1];
						if (event.shiftKey && (scope.activeElement === first || !dialog.contains(scope.activeElement))) {
							event.preventDefault();
							last?.focus();
						} else if (!event.shiftKey && (scope.activeElement === last || !dialog.contains(scope.activeElement))) {
							event.preventDefault();
							first?.focus();
						}
					}
					event.stopPropagation();
				});
			});
			on(overlay, "cancel", function(event) {
				event.preventDefault();
				closeDialog();
			});
			on(d, "shown.bs.modal", visibility);
			on(d, "hidden.bs.modal", visibility);
		}
		function openDialog(options) {
			if (!config().enabled || !config().feedback || !ui || !ui.overlay.hidden || d.fullscreenElement || d.pointerLockElement || d.querySelector(".modal.show,[role=\"dialog\"][aria-modal=\"true\"]")) return;
			fieldCleanup.splice(0).forEach((remove) => remove());
			send("feedback", "open");
			previousFocus = ui.scope.activeElement || d.activeElement;
			var dialog = ui.dialog;
			dialog.textContent = "";
			var head = el("div", "head", "", dialog);
			var title = el("h2", "", t("s2"), head);
			title.id = "orphe-sk-title";
			var close = el("button", "", "×", head);
			close.type = "button";
			close.setAttribute("aria-label", t("s3"));
			on(close, "click", closeDialog);
			el("p", "note", t("s4"), dialog);
			if (ctx.connection() === "unsupported") el("p", "note", t("s5"), dialog);
			function field(label, name, id) {
				var l = el("label", "", label, dialog);
				l.htmlFor = id;
				var f = el(name, "", "", dialog);
				f.id = id;
				return f;
			}
			var kind = field(t("s6"), "select", "orphe-sk-kind");
			[
				["bug", t("s7")],
				["request", t("s8")],
				["question", t("s9")]
			].forEach(function(pair) {
				var option = el("option", "", pair[1], kind);
				option.value = pair[0];
			});
			if ([
				"bug",
				"request",
				"question"
			].indexOf(options.kind || "") >= 0) kind.value = options.kind;
			var message = field(t("s10"), "textarea", "orphe-sk-message");
			message.rows = 3;
			message.maxLength = 6e3;
			var context = field(t("s11"), "textarea", "orphe-sk-context");
			context.rows = 5;
			context.maxLength = 12e3;
			context.value = diagnostics();
			var actions = el("div", "actions", "", dialog);
			var github = el("a", "primary", t("s12"), actions);
			github.target = "_blank";
			github.rel = "noopener noreferrer";
			var copy = el("button", "", t("s13"), actions);
			copy.type = "button";
			var status = el("p", "note", "", dialog);
			status.setAttribute("role", "status");
			var privacy = el("a", "privacy", t("s14"), dialog);
			const privacyURL = config().privacyUrl;
			if (privacyURL) {
				const link = new URL(privacyURL);
				link.searchParams.set("lang", lang());
				privacy.href = link.href;
			} else privacy.remove();
			const contact = config().feedback;
			el("p", "note", t(contact && (contact.formUrl || contact.endpoint) && !optedOut() ? "contactAvailable" : "s15"), dialog);
			function report() {
				return "[" + kind.value + "] " + page() + "\n\n" + message.value + "\n\n" + context.value;
			}
			function update() {
				const feedback = config().feedback;
				var result = issueURL(feedback ? feedback.repo : "", "[" + kind.value + "] " + page(), report());
				github.href = result.url;
				github.hidden = !result.url;
				status.textContent = result.truncated ? t("s16") : t("s17");
			}
			[
				kind,
				message,
				context
			].forEach(function(f) {
				on(f, "input", update);
			});
			update();
			on(github, "click", function() {
				update();
				send("feedback", "github");
			});
			function copied(ok) {
				if (!ui?.overlay.open || dialog !== ui.dialog || !status.isConnected) return;
				status.textContent = ok ? t("s18") : t("s19");
			}
			function fallbackCopy(text) {
				if (!ui?.overlay.open || dialog !== ui.dialog || !status.isConnected) return;
				var area = dialog.querySelector("#orphe-sk-copy");
				if (!area) {
					var label = el("label", "", t("s20"), dialog);
					label.htmlFor = "orphe-sk-copy";
					area = el("textarea", "", "", dialog);
					area.id = "orphe-sk-copy";
					area.rows = 5;
				}
				area.value = text;
				area.focus();
				area.select();
				var ok = false;
				try {
					ok = d.execCommand("copy");
				} catch (_) {}
				copied(ok);
			}
			on(copy, "click", function() {
				send("feedback", "copy");
				var text = report();
				try {
					if (w.navigator.clipboard && w.navigator.clipboard.writeText) w.Promise.resolve(w.navigator.clipboard.writeText(text)).then(guard(function() {
						copied(true);
					}), guard(function() {
						fallbackCopy(text);
					}));
					else fallbackCopy(text);
				} catch (_) {
					fallbackCopy(text);
				}
			});
			const destinations = config().feedback;
			if (!optedOut() && destinations && destinations.formUrl) {
				var form = el("a", "", t("s21"), actions);
				form.target = "_blank";
				form.rel = "noopener noreferrer";
				form.href = destinations.formUrl;
				on(form, "click", function(event) {
					var href = destinations.formUrl.replace(/\{report\}/g, encodeURIComponent(wellFormed(report())));
					if (!config().enabled || !config().feedback || optedOut() || href.length > DEFAULTS.issueUrlLimit) {
						event.preventDefault();
						status.textContent = t("s22");
						return;
					}
					form.href = href;
					send("feedback", "form");
				});
			}
			if (!optedOut() && destinations && destinations.endpoint) {
				var submit = el("button", "", t("s23"), actions);
				submit.type = "button";
				on(submit, "click", function() {
					if (!config().enabled || !config().feedback || optedOut()) return;
					submit.disabled = true;
					status.textContent = t("s24");
					send("feedback", "form");
					Promise.resolve().then(() => {
						const current = config().feedback;
						if (!config().enabled || !current || current.endpoint !== destinations.endpoint || optedOut()) throw Error("disabled");
						return w.fetch(destinations.endpoint, {
							method: "POST",
							redirect: "error",
							credentials: "omit",
							referrerPolicy: "no-referrer",
							headers: { "Content-Type": "text/plain;charset=UTF-8" },
							body: JSON.stringify({
								kind: kind.value,
								report: report()
							})
						});
					}).then(function(r) {
						if (!r.ok) throw new Error("send");
						return r.json();
					}).then(guard(function(r) {
						if (!r || r.ok !== true) status.textContent = t("s25");
						else status.textContent = t("s26");
						submit.disabled = false;
					}), guard(function() {
						status.textContent = t("s27");
						submit.disabled = false;
					}));
				});
			}
			visibility();
			ui.overlay.hidden = false;
			ui.overlay.showModal();
			ui.button.setAttribute("aria-expanded", "true");
			close.focus();
		}
		function closeDialog() {
			if (!ui || ui.overlay.hidden) return;
			ui.overlay.close();
			ui.overlay.hidden = true;
			ui.button.setAttribute("aria-expanded", "false");
			if (previousFocus && previousFocus.focus && previousFocus.isConnected) previousFocus.focus();
		}
		return {
			start: guard(start),
			refresh: guard(visibility),
			open: guard((options = {}) => {
				if (!ready) {
					pendingOpen = options;
					if (d.body) start();
				} else openDialog(options);
			}),
			show: guard(() => {
				hidden = false;
				if (!ready && d.body) start();
				visibility();
			}),
			hide: guard(() => {
				hidden = true;
				visibility();
			}),
			isVisible: safe(() => !!(ui && !ui.button.hidden && ui.button.isConnected && ui.button.getClientRects().length && w.getComputedStyle(ui.button).visibility !== "hidden"), false),
			destroy: guard(() => {
				closeDialog();
				observer?.disconnect();
				cleanup.splice(0).forEach((fn) => fn());
				fieldCleanup.splice(0).forEach((fn) => fn());
				ui?.host.remove();
				ui = void 0;
				ready = false;
			})
		};
	}
	// src/toolkit/site/diagnostics.ts
	var TOOLKITS = [
		"core",
		"insole",
		"core-companion",
		"companion"
	];
	var CONNECTIONS = [
		"connected",
		"disconnected",
		"connecting",
		"none",
		"attempt",
		"ok",
		"cancel",
		"fail",
		"unsupported"
	];
	var LABELS = {
		toolkit: TOOLKITS,
		toolkitKind: TOOLKITS,
		profile: [
			"core",
			"insole",
			"auto",
			"realtime",
			"fifo",
			"calibration",
			"insole-realtime",
			"insole-fifo",
			"realtime-orientation",
			"realtime-pressure",
			"realtime-full",
			"realtime-full-step",
			"step-analysis",
			"fifo-recording",
			"custom"
		],
		mode: [
			"analysis",
			"raw",
			"sensor-values",
			"step-analysis",
			"realtime",
			"fifo",
			"both",
			"SENSOR_VALUES",
			"STEP_ANALYSIS",
			"STEP_ANALYSIS_AND_SENSOR_VALUES",
			"realtime-1",
			"realtime-2",
			"realtime-3",
			"realtime-4",
			"fifo-1",
			"fifo-2",
			"fifo-3",
			"fifo-4"
		],
		connection: CONNECTIONS,
		connectionState: CONNECTIONS
	};
	var ORDER = [
		"toolkit",
		"toolkitKind",
		"slot",
		"connected",
		"connection",
		"connectionState",
		"profile",
		"mode",
		"sdkVersion",
		"firmware",
		"firmwareVersion"
	];
	var VERSION_ONLY = /^v?\d{1,3}\.\d{1,3}(?:\.\d{1,3})?(?:[-+](?:alpha|beta|rc)[.-]?\d{0,3})?$/i;
	var FIRMWARE_SUFFIX = /-(\d{1,3}-\d{1,5}-20\d{6}-\d{1,3})$/;
	function part(key, value, values) {
		if (LABELS[key]?.includes(String(value))) return key + ": " + value;
		if (key === "slot" && typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 7) return "slot: " + value;
		if (key === "connected" && typeof value === "boolean") return "connected: " + value;
		if ([
			"sdkVersion",
			"firmware",
			"firmwareVersion"
		].includes(key) && typeof value === "string") {
			if ((key === "sdkVersion" || values.connected === true) && VERSION_ONLY.test(value)) return key + ": " + value;
			if (key !== "sdkVersion" && values.connected === true) {
				const version = FIRMWARE_SUFFIX.exec(value);
				if (version) return key + ": " + version[1];
			}
		}
	}
	/** One line per provider, so two sensor slots stay distinguishable in a report. */
	function diagnosticLines(providers) {
		const lines = [];
		for (const provider of providers.slice(0, 16)) try {
			const values = provider();
			if (values && typeof values.then === "function") {
				Promise.resolve(values).catch(() => {});
				continue;
			}
			const parts = ORDER.map((key) => Object.prototype.hasOwnProperty.call(values, key) ? part(key, values[key], values) : void 0).filter((text) => !!text);
			if (parts.length) lines.push(parts.join(" · "));
		} catch {}
		return [...new Set(lines)];
	}
	// src/toolkit/site/runtime.ts
	/** Isolated factory for tests; it has no test-host override and never patches platform APIs. */
	function createSite(w, initial = {}, queued = []) {
		const url = new URL(w?.location.href || "file:///");
		let settings = initial, config = resolveConfig(url, settings), store, transport, ui;
		let liveLanguage, connection = "none", viewed = false, unsupported = false, active = false, suppressed = false;
		const debug = { hits: [] }, errors = [], providers = [], buttons = [];
		const cleanup = [];
		const tag = w?.document.currentScript;
		const lang = safe(() => config.lang !== "auto" ? config.lang : liveLanguage || language(url.searchParams.get("lang"), config.pathLanguage || settings.lang || w?.document.documentElement.getAttribute("data-lang"), w?.document.documentElement.lang, config.enabled ? store?.language() : ""), "ja");
		const buttonVisible = () => config.enabled && !!config.feedback && config.feedback.button !== "hidden";
		const rendered = (button) => button.isConnected && (typeof button.getClientRects !== "function" || button.getClientRects().length > 0);
		let boxes;
		const watchBox = safe((button) => {
			if (!w?.ResizeObserver) return;
			boxes ||= new w.ResizeObserver(safe(() => {
				ui?.refresh();
			}, void 0));
			boxes.observe(button);
		}, void 0);
		const syncButtons = safe(() => {
			for (const button of buttons) {
				button.hidden = !buttonVisible();
				button.style.visibility = suppressed ? "hidden" : "";
				button.title = lang() === "en" ? "Feedback" : "不具合・要望";
				button.setAttribute("aria-label", button.title);
			}
			ui?.refresh();
		}, void 0);
		const diagnosticText = () => [
			"page: " + publicPage(config.page),
			"site: " + (config.official ? config.site : "custom"),
			"language: " + lang(),
			"SDK version: " + VERSION,
			"bluetooth request: " + connection,
			"errors: " + (errors.join(", ") || "none"),
			"last events: " + (transport?.events.join(", ") || ""),
			...diagnosticLines(providers)
		].join("\n");
		function ensureUI() {
			if (!w || !config.enabled || !config.feedback || !store || !transport) return;
			if (!ui) ui = feedbackUI({
				w,
				config: () => config,
				lang,
				setLanguage: (value) => {
					liveLanguage = value;
					syncButtons();
				},
				diagnostics: diagnosticText,
				optedOut: store.optedOut,
				send: transport.send,
				connection: () => connection,
				hasHeader: () => buttons.some(rendered),
				tag
			});
			return ui;
		}
		function listen(target, type, listener) {
			const wrapped = safe(listener, void 0);
			target.addEventListener(type, wrapped);
			cleanup.push(() => target.removeEventListener(type, wrapped));
		}
		const startUI = safe(() => {
			ensureUI()?.start();
		}, void 0);
		function activate() {
			if (!w || !config.enabled || active) return;
			active = true;
			store ||= storage(w);
			for (const args of queued) if (args[0] === "optOut" && typeof args[1] === "boolean") store.optOut(args[1]);
			transport ||= analytics(w, () => config, store, debug, url.searchParams.get("sitekit-debug") === "1" || store.read(KEYS.debug, 0) == 1);
			const rememberError = (raw) => {
				const name = record(raw).name;
				errors.push(typeof name === "string" && [
					"TypeError",
					"RangeError",
					"ReferenceError",
					"SyntaxError",
					"URIError",
					"EvalError"
				].includes(name) ? name : "Error");
				if (errors.length > 3) errors.shift();
				transport?.send("err");
			};
			listen(w, "error", (event) => rememberError(event.error));
			listen(w, "unhandledrejection", (event) => rememberError(event.reason));
			listen(w.document, "click", (event) => {
				const a = event.target?.closest?.("a[href]");
				if (!a || a.closest("#orphe-site-kit")) return;
				const dest = new URL(a.href, url.href);
				if (!/^https?:$/.test(dest.protocol)) return;
				let door = a.getAttribute("data-door") || "";
				if (!door && dest.origin === url.origin) {
					if (/\/start\/(?:index\.html)?$/.test(dest.pathname)) door = "start";
					if (/\/play\/(?:index\.html)?$/.test(dest.pathname)) door = "play";
					if (/\/develop\/(?:index\.html)?$/.test(dest.pathname)) door = "build";
				}
				if (door) transport?.send("door", door);
				if (dest.hostname !== url.hostname) transport?.send("out", OUTBOUND_HOSTS.includes(dest.hostname) ? dest.hostname : "other");
			});
			listen(w, "storage", (event) => {
				store?.changed(event.key);
				syncButtons();
			});
			if (!viewed) {
				transport.hit("/" + config.site + "/" + publicPage(config.page), false);
				viewed = true;
			}
			if (w.document.readyState === "loading") listen(w.document, "DOMContentLoaded", startUI);
			else startUI();
		}
		function deactivate() {
			cleanup.splice(0).forEach((fn) => fn());
			ui?.destroy();
			ui = void 0;
			active = false;
		}
		const configure = safe((next) => {
			settings = mergeConfig(settings, next);
			config = resolveConfig(url, settings);
			if (!config.enabled) deactivate();
			else {
				activate();
				if (!config.feedback) {
					ui?.destroy();
					ui = void 0;
				} else if (w?.document.body) startUI();
			}
			syncButtons();
		}, void 0);
		const api = {
			get enabled() {
				return !!w && config.enabled;
			},
			get lang() {
				return lang();
			},
			get page() {
				return config.page;
			},
			get site() {
				return config.site;
			},
			version: VERSION,
			debug,
			configure,
			track: safe((name, props) => {
				if (!config.enabled || !slug(name)) return;
				transport?.send("ev", EVENT_NAMES.includes(slug(name)) ? slug(name) : "custom", void 0, void 0, safeProps(props));
			}, void 0),
			result: safe((input) => {
				if (!config.enabled || !config.results) return;
				const result = validateResult(input, config.page, Date.now());
				if (!result) return;
				store?.add(result);
				transport?.send("result", result.outcome, void 0, result.game);
				for (const [metric, n] of Object.entries(result.metrics)) if (METRIC_NAMES.includes(slug(metric))) transport?.send("result", slug(metric), bucket(n), result.game);
			}, void 0),
			history: safe((game) => config.enabled && config.results && store ? JSON.parse(JSON.stringify(store.refresh().filter((r) => !game || r.game === slug(game)))) : [], []),
			stats: safe(() => config.enabled && store ? store.stats() : {
				pages: [],
				games: []
			}, {
				pages: [],
				games: []
			}),
			clearHistory: safe(() => config.enabled ? store?.clear() || false : false, false),
			optOut: safe((value) => config.enabled ? store?.optOut(value) ?? true : true, true),
			feedback: {
				open: safe((options) => {
					if (config.enabled) ensureUI()?.open(options);
				}, void 0),
				show: safe(() => {
					if (!config.enabled) return;
					suppressed = false;
					ensureUI()?.show();
					syncButtons();
				}, void 0),
				hide: safe(() => {
					if (!config.enabled) return;
					suppressed = true;
					ui?.hide();
					syncButtons();
				}, void 0),
				isVisible: safe(() => config.enabled && !!ui?.isVisible(), false),
				get buttonVisible() {
					return buttonVisible();
				},
				registerButton: safe((button) => {
					if (!config.enabled || !config.feedback || buttons.includes(button)) return;
					buttons.push(button);
					watchBox(button);
					syncButtons();
				}, void 0)
			},
			ble: safe((status, detail) => {
				if (!config.enabled) return;
				if (status === "disconnect") {
					connection = "disconnected";
					return;
				}
				if (![
					"attempt",
					"ok",
					"cancel",
					"fail",
					"unsupported"
				].includes(status)) return;
				if (status === "unsupported") {
					if (unsupported) return;
					unsupported = true;
				}
				let error;
				if (status === "fail") error = [
					"AbortError",
					"SecurityError",
					"NotSupportedError",
					"NetworkError",
					"InvalidStateError",
					"NotAllowedError",
					"TypeError",
					"UnknownError",
					"OperationError",
					"TimeoutError",
					"NotFoundError"
				].includes(detail?.error || "") ? detail.error.toLowerCase() : "error";
				connection = status + (error ? "/" + error : "");
				transport?.send("ble", status, error);
			}, void 0),
			diagnostics: safe((provider) => {
				if (config.enabled && typeof provider === "function" && !providers.includes(provider) && providers.length < 16) providers.push(provider);
			}, void 0),
			push: safe((command, ...args) => {
				if (command === "configure") configure(args[0]);
				else if (command === "track") api.track(args[0], args[1]);
				else if (command === "result") api.result(args[0]);
				else if (command === "optOut") api.optOut(args[0]);
				else if (command === "feedback.open") api.feedback.open(args[0]);
				else if (command === "feedback.show") api.feedback.show();
				else if (command === "feedback.hide") api.feedback.hide();
			}, void 0)
		};
		for (const args of queued) if (args[0] === "configure") settings = mergeConfig(settings, args[1]);
		config = resolveConfig(url, settings);
		safe(activate, void 0)();
		for (const args of queued) if (args[0] !== "configure" && args[0] !== "optOut") api.push(args[0], ...args.slice(1));
		queued = [];
		return api;
	}
	var INSTANCE = Symbol.for("orphe.site.sdk.v1");
	/** Both browser entry points use the same per-window instance, including when disabled. */
	function installSite(w) {
		if (!w) return createSite();
		const shared = w;
		if (shared[INSTANCE]) return shared[INSTANCE];
		const api = createSite(w, scriptConfig(w.document.currentScript), readQueue(w.OrpheSite));
		shared[INSTANCE] = api;
		w.OrpheSite = api;
		w.configureOrpheSite = api.configure;
		return api;
	}
	// src/toolkit/site/index.ts
	var site = (() => {
		try {
			return installSite(typeof window === "undefined" ? void 0 : window);
		} catch {
			return createSite();
		}
	})();
	function configureOrpheSite(config) {
		site.configure(config);
	}
	exports.configureOrpheSite = configureOrpheSite;
	exports.site = site;
	return exports;
})({});
