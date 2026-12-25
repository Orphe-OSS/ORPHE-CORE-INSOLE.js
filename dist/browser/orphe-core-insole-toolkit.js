var OrpheCoreInsoleToolkit = (function(exports, src_index_ts) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// \0rolldown/runtime.js
	var __defProp = Object.defineProperty;
	var __exportAll = (all, no_symbols) => {
		let target = {};
		for (var name in all) __defProp(target, name, {
			get: all[name],
			enumerable: true
		});
		if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
		return target;
	};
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
	// src/toolkit/device-guard.ts
	/**
	* 別スロットが同じデバイスを使っていれば拒否する DeviceGuard を作る。
	* @param slots スロットの一覧（遅延参照。生成中の配列も扱えるよう関数で渡す）
	* @param id このスロットの番号
	* @param label エラーメッセージに使うデバイス名
	* @param enabled false を返す間は拒否しない
	*/
	function duplicateDeviceGuard(slots, id, label, enabled = () => true) {
		return (device) => {
			if (!enabled()) return null;
			for (const slot of slots()) {
				if (!slot || slot.id === id) continue;
				const assigned = slot.transport.device;
				if (!assigned) continue;
				if (assigned === device || assigned.id && device.id && assigned.id === device.id) return `Bluetooth device "${device.name || device.id || "unknown"}" is already assigned to ${label} ${String(slot.id + 1).padStart(2, "0")}. Select a different device.`;
			}
			return null;
		};
	}
	/** Site hooks are observational: never let telemetry change a device operation. */
	function toolkitSiteCall(action) {
		try {
			const result = action();
			if (result && typeof result.then === "function") Promise.resolve(result).catch(() => {});
		} catch {}
	}
	/** Observe only the chooser belonging to this user action, not reconnect/notify loops. */
	function toolkitSiteConnection(target) {
		const profile = target.profile;
		let selected = false;
		let offSelected;
		let attempted = false;
		let original;
		let wrapped;
		let own = false;
		let finished = false;
		toolkitSiteCall(() => {
			if (!site.enabled) return;
			offSelected = target.onEvent("onScan", () => {
				selected = true;
			});
			original = profile.requestDeviceOptions;
			own = Object.prototype.hasOwnProperty.call(profile, "requestDeviceOptions");
			wrapped = function() {
				const options = original.call(this);
				selected = false;
				if (!attempted) {
					attempted = true;
					toolkitSiteCall(() => site.ble("attempt"));
				}
				return options;
			};
			profile.requestDeviceOptions = wrapped;
		});
		return (error, connected = true) => {
			if (finished) return;
			finished = true;
			toolkitSiteCall(() => offSelected?.());
			toolkitSiteCall(() => {
				if (wrapped && profile.requestDeviceOptions === wrapped) {
					if (own) profile.requestDeviceOptions = original;
					else delete profile.requestDeviceOptions;
				}
			});
			toolkitSiteCall(() => {
				const failure = error;
				if (failure?.code === "NO_BLUETOOTH") {
					site.ble("unsupported");
					return;
				}
				if (!attempted) return;
				if (!error && connected) {
					site.ble("ok");
					return;
				}
				if (failure?.name === "NotFoundError" && !selected) {
					site.ble("cancel");
					return;
				}
				const name = [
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
				].includes(failure?.name || "") ? failure.name : "Error";
				site.ble("fail", { error: name });
			});
		};
	}
	var siteDisconnects = /* @__PURE__ */ new WeakSet();
	/** No diagnostic listener is added on a developer's site while features are disabled. */
	function toolkitSiteWatchDisconnect(target) {
		toolkitSiteCall(() => {
			if (!site.enabled || siteDisconnects.has(target)) return;
			target.onEvent("onDisconnect", () => toolkitSiteCall(() => {
				site.ble("disconnect");
			}));
			siteDisconnects.add(target);
		});
	}
	// src/toolkit/dom.ts
	/** Toolkit の UI 生成に使う共通ヘルパ */
	/** 要素を作って親要素へ追加する */
	function buildElement(tagName, innerHTML, className, style, parent) {
		const element = document.createElement(tagName);
		element.innerHTML = innerHTML;
		element.className = className;
		if (style !== "") element.setAttribute("style", style);
		parent.appendChild(element);
		return element;
	}
	/** id で要素を取る（見つからなければ null） */
	function byId(id) {
		return document.getElementById(id);
	}
	/** Append synchronously so the host row never gains UI after its first paint. */
	function appendToolkitFeedback(parent) {
		toolkitSiteCall(() => {
			const feedback = site.feedback;
			if (!site.enabled || !feedback.buttonVisible) return;
			if (document.querySelector(".orphe-toolkit-feedback")) return;
			const button = document.createElement("button");
			button.type = "button";
			button.className = "orphe-toolkit-feedback";
			button.setAttribute("aria-label", site.lang === "en" ? "Feedback" : "不具合・要望");
			button.title = button.getAttribute("aria-label");
			button.setAttribute("aria-haspopup", "dialog");
			button.style.cssText = "flex:0 0 44px;align-self:center;width:44px;min-width:44px;height:44px;min-height:44px;padding:10px;margin:0 0 0 4px;border:1px solid rgba(255,255,255,.3);border-radius:6px;background:#0a0f1f;color:#f4f7ff;cursor:pointer;line-height:1;";
			button.innerHTML = "<svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z\"/><path d=\"M7 9h10M7 13h7\"/></svg>";
			button.addEventListener("click", () => toolkitSiteCall(() => site.feedback.open()));
			button.addEventListener("focus", () => {
				button.style.outline = "3px solid #22e3ff";
				button.style.outlineOffset = "2px";
			});
			button.addEventListener("blur", () => {
				button.style.removeProperty("outline");
				button.style.removeProperty("outline-offset");
			});
			parent.style.flexWrap = "wrap";
			const status = parent.querySelector("[id^=\"ui\"]");
			if (status) status.style.maxWidth = "100%";
			const firmware = parent.querySelector("[id^=\"fw_badge\"]");
			if (firmware) {
				firmware.style.whiteSpace = "normal";
				firmware.style.overflowWrap = "anywhere";
			}
			parent.appendChild(button);
			feedback.registerButton?.(button);
		});
	}
	// src/toolkit/core-toolkit.ts
	/**
	* CoreToolkit — ORPHE CORE の接続 GUI（Bootstrap 5 + bootstrap-icons 前提）。
	*
	* buildCoreToolkit() を呼ぶだけで、接続トグル・周波数・バッテリー・LED・設定モーダルを生成する。
	* 操作対象は cores（= bles）[0] / [1]。要素は OrpheCoreInsole（coreProfile）なので、
	* `cores[0].on('acc', …)` / `cores[0].onEvent('onConnect', …)` / `cores[0].commands.setLED(…)` で使う。
	*/
	var core_toolkit_exports = /* @__PURE__ */ __exportAll({
		CTbuildElement: () => CTbuildElement,
		bles: () => bles,
		buildCoreToolkit: () => buildCoreToolkit,
		changeAccRange: () => changeAccRange,
		changeGryoRange: () => changeGryoRange,
		changeLEDBrightness: () => changeLEDBrightness,
		changeLR: () => changeLR,
		changeNotify: () => changeNotify,
		cores: () => cores,
		guardCoreToolkitBluetooth: () => guardCoreToolkitBluetooth,
		resetCoreModule: () => resetCoreModule,
		setHeaderStatusOffline: () => setHeaderStatusOffline,
		startCoreInstepSetup: () => startCoreInstepSetup,
		switchCoreBluetoothDevice: () => switchCoreBluetoothDevice,
		toggleCoreModule: () => toggleCoreModule,
		toggleLED: () => toggleLED,
		updateBatteryInfo: () => updateBatteryInfo,
		updateModalParameters: () => updateModalParameters
	});
	/** 別スロットで使用中のデバイスを拒否するか（スロットごと。buildCoreToolkit の rejectDuplicateDevices） */
	var rejectDuplicates = /* @__PURE__ */ new Map();
	function createToolkitCore(id) {
		return new src_index_ts.OrpheCoreInsole({
			profile: (0, src_index_ts.coreProfile)({ namePrefix: "CR-" }),
			id,
			deviceGuard: duplicateDeviceGuard(() => cores, id, "ORPHE CORE", () => rejectDuplicates.get(id) !== false),
			events: { onError: (error) => console.error("CoreToolkit:", error) }
		});
	}
	/** 操作対象の ORPHE CORE（最大 2 台） */
	var cores = [createToolkitCore(0), createToolkitCore(1)];
	/** cores の別名 */
	var bles = cores;
	var siteProviders$1 = /* @__PURE__ */ new Map();
	var toolkitOptions = /* @__PURE__ */ new Map();
	var connecting = /* @__PURE__ */ new Set();
	/** UI 更新用の購読を張ったスロット（二重登録しない） */
	var wiredCores = /* @__PURE__ */ new WeakSet();
	function beginOptionsFor(options) {
		const { range, rejectDuplicateDevices: _reject, tryRememberedBeforePicker: _try, ...rest } = options;
		const beginOptions = {
			...rest,
			useSharedBridge: options.useSharedBridge !== false
		};
		if (range && range.acc !== -1 && range.gyro !== -1) beginOptions.range = range;
		return beginOptions;
	}
	/** 周波数表示の購読をスロットごとに 1 回だけ張る（タブ間共有の Secondary は「共有」表示のまま） */
	function wireToolkitUi(ble) {
		if (wiredCores.has(ble)) return;
		wiredCores.add(ble);
		ble.on("ble_frequency", (freq) => {
			if (ble.sharedBridgeRole === "secondary") return;
			const el = byId(`freq${ble.id}`);
			if (el) el.innerHTML = `${Math.floor(freq)} Hz`;
		});
	}
	function core(no) {
		const target = cores[no];
		if (!target) throw new RangeError(`CoreToolkit: core_id ${no} is out of range.`);
		return target;
	}
	/**
	* コアモジュール操作 GUI を生成する。
	* @param parent_element CoreToolkit を追加する親要素
	* @param title トグルボタンの横に表示するタイトル
	* @param core_id 0 または 1
	* @param notification 開始する通知（STEP_ANALYSIS / SENSOR_VALUES / STEP_ANALYSIS_AND_SENSOR_VALUES）
	*/
	function buildCoreToolkit(parent_element, title, core_id = 0, notification = "STEP_ANALYSIS_AND_SENSOR_VALUES", options = {}) {
		options.range = options.range || {
			acc: -1,
			gyro: -1
		};
		if (typeof options.autoReconnect === "undefined") options.autoReconnect = true;
		toolkitOptions.set(core_id, options);
		if (!(options.range && options.range.acc != -1 && options.range.gyro != -1)) {
			if (options.range.acc == 16) options.range.acc = 3;
			else if (options.range.acc == 8) options.range.acc = 2;
			else if (options.range.acc == 4) options.range.acc = 1;
			else if (options.range.acc == 2) options.range.acc = 0;
			if (options.range.gyro == 2e3) options.range.gyro = 3;
			else if (options.range.gyro == 1e3) options.range.gyro = 2;
			else if (options.range.gyro == 500) options.range.gyro = 1;
			else if (options.range.gyro == 250) options.range.gyro = 0;
		}
		if (!siteProviders$1.has(core_id)) siteProviders$1.set(core_id, () => ({
			toolkit: "core",
			slot: core_id,
			profile: "core",
			connected: core(core_id).isConnected(),
			mode: byId(`select_notify${core_id}`)?.value || byId(`switch_ble${core_id}`)?.getAttribute("notification") || notification,
			firmware: core(core_id).isConnected() ? core(core_id).firmware?.name || "" : ""
		}));
		toolkitSiteCall(() => site.diagnostics(siteProviders$1.get(core_id)));
		const div_form_check = buildElement("div", "", "form-ckeck form-switch d-flex", "", parent_element);
		div_form_check.id = `core_toolkit${core_id}`;
		const input = buildElement("input", "", "form-check-input position-relative", "", div_form_check);
		input.setAttribute("type", "checkbox");
		input.setAttribute("role", "switch");
		input.setAttribute("id", `switch_ble${core_id}`);
		input.setAttribute("notification", notification);
		input.setAttribute("value", `${core_id}`);
		input.addEventListener("change", function() {
			toggleCoreModule(this, options);
		});
		buildElement("label", title, "form-check-label ms-1", "", div_form_check);
		const span_group = buildElement("span", "", "", "", div_form_check);
		span_group.id = `ui${core_id}`;
		span_group.style.visibility = "hidden";
		const span_activity = buildElement("span", `<i class="bi bi-activity position-relative">
        <span class="position-absolute top-0 start-50 translate-middle badge text-muted" style="font-size:0.2em;"
          id="freq${core_id}">
        </span>
      </i>`, "text-muted ms-1", "", span_group);
		span_activity.id = `icon_bluetooth${core_id}`;
		const span_battery = buildElement("span", `<i class="bi bi-battery"></i>`, "text-muted ms-1", "", span_group);
		span_battery.id = `icon_battery${core_id}`;
		span_battery.setAttribute("core_id", `${core_id}`);
		span_battery.addEventListener("click", function() {
			updateBatteryInfo(span_battery);
		});
		const span_led = buildElement("span", `<i class="bi bi-brightness-alt-high position-relative"><span class="position-absolute  top-0 start-50 tanslate-middle badge text-muted bg-light" style="font-size:0.2em;" id="led_number${core_id}">
          0
        </span>
      </i>`, "text-muted ms-1", "", span_group);
		span_led.id = `icon_led${core_id}`;
		span_led.setAttribute("number", "0");
		span_led.setAttribute("value", `${core_id}`);
		span_led.addEventListener("click", function() {
			toggleLED(span_led);
		});
		const span_settings = buildElement("span", `<i
        class="bi bi-gear"></i>`, "text-muted ms-1", "", span_group);
		span_settings.id = `icon_settings${core_id}`;
		span_settings.setAttribute("value", `${core_id}`);
		span_settings.setAttribute("title", `settings for notification, sensor ranges.`);
		span_settings.setAttribute("data-bs-toggle", "modal");
		span_settings.setAttribute("data-bs-target", `#settings_modal${core_id}`);
		span_settings.addEventListener("click", function() {
			updateModalParameters(core_id);
		});
		const div_modal = buildElement("div", "", "modal fade", "", span_group);
		div_modal.id = `settings_modal${core_id}`;
		div_modal.setAttribute("tanindex", "-1");
		div_modal.setAttribute("aria-labelledby", "exampleModalLabel");
		div_modal.setAttribute("aria-hidden", "true");
		const div_modal_content = buildElement("div", "", "modal-content", "", buildElement("div", "", "modal-dialog text-dark", "", div_modal));
		buildElement("div", `<h5 class="modal-title" id="exampleModalLabel"><i class="bi bi-gear"></i> CORE0${core_id} Settings</h5 >
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>`, "modal-header", "", div_modal_content);
		const div_modal_body = buildElement("div", `<div class="form-floating mt-2">
    <select class="form-select text-black" id="select_notify${core_id}" aria-label="Floating label select example"
      onchange="changeNotify(${core_id}, this);">
      <option value="STEP_ANALYSIS">STEP_ANALYSIS</option>
      <option value="SENSOR_VALUES">SENSOR_VALUES</option>
      <option value="STEP_ANALYSIS_AND_SENSOR_VALUES" selected>STEP_ANALYSIS_AND_SENSOR_VALUES</option>
    </select>
    <label for="select_notify${core_id}" class="small">Realtime data protocol[not available]</label>
  </div>
  <div class="form-floating mt-2">
    <select class="form-select text-black" id="select_acc${core_id}" aria-label="Floating label select example"
      onchange="changeAccRange(${core_id},this);">
      <option value="0" selected>2</option>
      <option value="1">4</option>
      <option value="2">8</option>
      <option value="3">16</option>
    </select>
    <label for="select_acc${core_id}" class="small">Accelerometer Range [g]</label>
  </div>
  <div class="form-floating mt-2">
    <select class="form-select text-black" id="select_gyro${core_id}" aria-label="Floating label select example"
      onchange="changeGryoRange(${core_id},this);">
      <option value="0" selected>250</option>
      <option value="1">500</option>
      <option value="2">1000</option>
      <option value="3">2000</option>
    </select>
    <label for="select_gyro${core_id}" class="small">Gryorscope Range [g]</label>
  </div>
  <div class="form-floating mt-2">
    <select class="form-select text-black" id="select_lr${core_id}" aria-label="lr"
    onchange="changeLR(${core_id},this);">
      <option value="0" selected>LEFT plantar</option>
      <option value="1">RIGHT plantar</option>
      <option value="2">LEFT instep</option>
      <option value="3">RIGHT instep</option>
    </select>
    <label for="select_gyro${core_id}" class="small">LEFT/RIGHT</label>
  </div>
  <div class="d-grid gap-2 col-10 mx-auto mt-3">
    <button class="btn btn-outline-primary" type="button" id="button_instep_setup${core_id}" onclick="startCoreInstepSetup(${core_id});">Instep Setup</button>
    <div class="small text-muted" id="instep_setup_status${core_id}" role="status"></div>
  </div>
  <div class="d-grid gap-2 col-12 mx-auto mt-4">
    <label for="range_brightness${core_id}" class="form-label small">LED Brightness</label>
    <input type="range" class="form-range" min="0" max="255" step="1" id="range_brightness${core_id}" onchange="changeLEDBrightness(${core_id},this);">
  </div>
  <div class="d-grid gap-2 col-10 mx-auto mt-4">
  <button class="btn btn-warning text-white" type="button" onclick="resetCoreModule(${core_id});">Reset
    Attitude & Gait Analysis</button>
  <button class="btn btn-outline-primary" type="button" id="button_switch_device${core_id}">Select another CORE</button>
	</div>`, "modal-body", "", div_modal_content);
		const select_notify = div_modal_body.querySelector(`#select_notify${core_id}`);
		if (select_notify) {
			if (notification == "STEP_ANALYSIS") select_notify.options[0].selected = true;
			else if (notification == "SENSOR_VALUES") select_notify.options[1].selected = true;
		}
		const switchDeviceButton = div_modal_body.querySelector(`#button_switch_device${core_id}`);
		if (switchDeviceButton) switchDeviceButton.addEventListener("click", function() {
			switchCoreBluetoothDevice(core_id, options);
		});
		appendToolkitFeedback(div_form_check);
	}
	/**
	* Web Bluetooth を使えないブラウザ（埋め込みブラウザなど）では接続 UI を無効化し、案内を表示する。
	* @returns Web Bluetooth を利用できる場合は true
	*/
	function guardCoreToolkitBluetooth(options = {}) {
		const coreIds = options.coreIds || [0, 1];
		const message = options.message || "Web Bluetooth is disabled in this browser. Open this page in Chrome to connect ORPHE CORE.";
		const disabledTitle = options.disabledTitle || "Open this page in Chrome to connect ORPHE CORE.";
		const isEmbeddedBrowser = /Electron|Codex/i.test(navigator.userAgent);
		if (window.isSecureContext && !!navigator.bluetooth && !isEmbeddedBrowser) return true;
		toolkitSiteCall(() => site.ble("unsupported"));
		coreIds.forEach(function(coreId) {
			const switchBle = byId(`switch_ble${coreId}`);
			if (!switchBle) return;
			switchBle.checked = false;
			switchBle.disabled = true;
			switchBle.title = disabledTitle;
		});
		let messageElement = options.messageElement;
		if (typeof messageElement === "string") messageElement = document.querySelector(messageElement);
		if (messageElement instanceof HTMLElement) {
			if (!messageElement.textContent?.trim()) messageElement.textContent = message;
			messageElement.style.display = "block";
		}
		return false;
	}
	/** 接続トグルが切り替わったときの処理 */
	async function toggleCoreModule(dom, options = {}) {
		const checked = dom.checked;
		const number = parseInt(dom.value);
		const ble = core(number);
		const notification = dom.getAttribute("notification") || "STEP_ANALYSIS_AND_SENSOR_VALUES";
		if (connecting.has(number)) {
			dom.checked = ble.isConnected();
			return;
		}
		if (checked) {
			const connectOptions = beginOptionsFor(options);
			const hasRemotePrimary = connectOptions.useSharedBridge === true && new src_index_ts.BleSharedBridge(number).isRemotePrimaryAvailable();
			const hasRememberedDevice = !!ble.transport.rememberedDevice();
			const shouldTryRememberedFirst = !!options.forceDeviceSelection && options.tryRememberedBeforePicker === true && (hasRemotePrimary || hasRememberedDevice);
			const firstBeginOptions = shouldTryRememberedFirst ? {
				...connectOptions,
				forceDeviceSelection: false
			} : connectOptions;
			rejectDuplicates.set(number, options.rejectDuplicateDevices !== false);
			wireToolkitUi(ble);
			toolkitSiteWatchDisconnect(ble);
			const finishSiteConnection = toolkitSiteConnection(ble);
			connecting.add(number);
			dom.disabled = true;
			try {
				try {
					await ble.begin(notification, firstBeginOptions);
				} catch (error) {
					if (!shouldTryRememberedFirst || !hasRememberedDevice || hasRemotePrimary) throw error;
					ble.transport.forgetRememberedDevice();
					await ble.begin(notification, connectOptions);
				}
			} catch (error) {
				finishSiteConnection(error);
				const sw = byId(`switch_ble${number}`);
				if (sw) sw.checked = false;
				const ui = byId(`ui${number}`);
				if (ui) ui.style.visibility = "hidden";
				ble.reportError(error);
				return;
			} finally {
				finishSiteConnection(void 0, ble.isConnected());
				connecting.delete(number);
				dom.disabled = false;
			}
			const ui = byId(`ui${number}`);
			if (ui) ui.style.visibility = "visible";
			if (ble.sharedBridgeRole === "secondary") {
				const freqEl = byId(`icon_bluetooth${number}`);
				if (freqEl) {
					freqEl.innerHTML = `<i class="bi bi-broadcast position-relative">
                  <span class="position-absolute top-0 start-50 translate-middle badge text-muted" style="font-size:0.2em;" id="freq${number}">
                    共有
                  </span>
                </i>`;
					freqEl.title = "別タブのBLE接続を共有中";
				}
				const off = ble.onEvent("onDisconnect", () => {
					off();
					const sw = byId(`switch_ble${number}`);
					if (sw) sw.checked = false;
					const uiEl = byId(`ui${number}`);
					if (uiEl) uiEl.style.visibility = "hidden";
				});
			}
		} else {
			ble.reset();
			const ui = byId(`ui${number}`);
			if (ui) ui.style.visibility = "hidden";
		}
	}
	/** 別の Bluetooth デバイスを chooser で選び直して接続する */
	async function switchCoreBluetoothDevice(no, options = {}) {
		const ble = core(no);
		const sw = byId(`switch_ble${no}`);
		const uiEl = byId(`ui${no}`);
		const notification = sw?.getAttribute("notification") || "STEP_ANALYSIS_AND_SENSOR_VALUES";
		rejectDuplicates.set(no, options.rejectDuplicateDevices !== false);
		wireToolkitUi(ble);
		toolkitSiteWatchDisconnect(ble);
		const finishSiteConnection = toolkitSiteConnection(ble);
		try {
			if (uiEl) uiEl.style.visibility = "hidden";
			ble.releaseSharedBridge();
			await ble.transport.selectDevice();
			const ret = await ble.begin(notification, beginOptionsFor(options));
			if (sw) sw.checked = !!ret;
			if (ret && uiEl) uiEl.style.visibility = "visible";
		} catch (error) {
			finishSiteConnection(error);
			if (sw) sw.checked = false;
			if (uiEl) uiEl.style.visibility = "hidden";
			ble.reportError(error);
		} finally {
			finishSiteConnection(void 0, ble.isConnected());
		}
	}
	/**
	* 接続したまま通知の種類を切り替える。
	* 同じ通知を二重に登録しないよう、登録済みの通知を止めてから begin し直す。
	*/
	function changeNotify(no, dom) {
		const ble = core(no);
		const options = beginOptionsFor(toolkitOptions.get(no) || {});
		const restart = () => {
			setTimeout(function() {
				ble.begin(dom.value, options).catch((error) => ble.reportError(error));
			}, 500);
		};
		const stop = (uuid) => ble.transport.stopNotify(uuid).catch(() => void 0);
		const current = ble.lastBeginType;
		if (current == "STEP_ANALYSIS") stop("STEP_ANALYSIS").then(restart);
		else if (current == "SENSOR_VALUES") stop("SENSOR_VALUES").then(restart);
		else if (current == "STEP_ANALYSIS_AND_SENSOR_VALUES") stop("STEP_ANALYSIS").then(() => stop("SENSOR_VALUES")).then(restart);
	}
	/** 加速度センサのレンジを変更する（select の値は index 0..3） */
	async function changeAccRange(no, dom) {
		const commands = core(no).commands;
		await commands.readDeviceInformation();
		await commands.setRange({ acc: src_index_ts.CORE_ACC_RANGES[parseInt(dom.value)] });
	}
	/** ジャイロセンサのレンジを変更する（select の値は index 0..3） */
	async function changeGryoRange(no, dom) {
		const commands = core(no).commands;
		await commands.readDeviceInformation();
		await commands.setRange({ gyro: src_index_ts.CORE_GYRO_RANGES[parseInt(dom.value)] });
	}
	/** LED の明るさを変更する */
	async function changeLEDBrightness(no, dom) {
		const commands = core(no).commands;
		await commands.readDeviceInformation();
		await commands.setLEDBrightness(parseInt(dom.value));
	}
	/** 取り付け位置（左右・足背/足底）を変更する */
	async function changeLR(no, dom) {
		await core(no).commands.setMountPosition(parseInt(dom.value));
	}
	/** セットアップの要求後、足を動かさずに待ってもらう時間（FW は完了を通知しない） */
	var INSTEP_SETUP_HOLD_MS = 3e3;
	/** 足背（instep）の取付角度のセットアップを要求し、設定モーダルに案内を表示する */
	async function startCoreInstepSetup(no) {
		const target = core(no);
		const button = byId(`button_instep_setup${no}`);
		const status = byId(`instep_setup_status${no}`);
		const show = (message, failed = false) => {
			if (!status) return;
			status.innerText = message;
			status.classList.toggle("text-danger", failed);
			status.classList.toggle("text-muted", !failed);
		};
		if (button) button.disabled = true;
		show("Keep your foot flat and still…");
		try {
			await target.commands.startInstepSetup();
			await new Promise((resolve) => setTimeout(resolve, INSTEP_SETUP_HOLD_MS));
			show("Setup request sent. If your foot moved, run it again.");
		} catch (error) {
			show(error?.code === "INVALID_MODE" ? "Select LEFT instep or RIGHT instep first." : "Could not send the setup request.", true);
			target.reportError(error);
		} finally {
			if (button) button.disabled = false;
		}
	}
	/** 設定モーダルの表示をデバイスの現在値に合わせる */
	async function updateModalParameters(no) {
		const obj = await core(no).commands.readDeviceInformation();
		const accOption = byId(`select_acc${no}`)?.options[obj.range.acc];
		if (accOption) accOption.selected = true;
		const gyroOption = byId(`select_gyro${no}`)?.options[obj.range.gyro];
		if (gyroOption) gyroOption.selected = true;
		const brightness = byId(`range_brightness${no}`);
		if (brightness) brightness.value = String(obj.led_brightness);
		const lrOption = byId(`select_lr${no}`)?.options[obj.lr];
		if (lrOption) lrOption.selected = true;
	}
	/** 姿勢と歩行解析をリセットする */
	function resetCoreModule(id) {
		const target = core(id);
		target.commands.resetAttitude().catch((error) => target.reportError(error));
		target.commands.resetAnalysisLogs().catch((error) => target.reportError(error));
	}
	/** バッテリー残量（3 段階）に合わせてアイコンを更新する */
	async function updateBatteryInfo(dom) {
		const number = parseInt(dom.getAttribute("core_id") || "0");
		const obj = await core(number).commands.readDeviceInformation();
		let str_battery_status;
		if (obj.battery == 0) str_battery_status = "empty";
		else if (obj.battery == 1) str_battery_status = "normal";
		else if (obj.battery == 2) str_battery_status = "full";
		const icon = byId(`icon_battery${number}`);
		if (!icon) return;
		icon.setAttribute("title", `${str_battery_status} `);
		if (obj.battery == 0) {
			icon.innerHTML = "<i class=\"bi bi-battery\"></i>";
			icon.className = "text-warning";
		} else if (obj.battery == 1) icon.innerHTML = "<i class=\"bi bi-battery-half\"></i>";
		else if (obj.battery == 2) icon.innerHTML = "<i class=\"bi bi-battery-full\"></i>";
	}
	/** LED の発光パターンを 1〜6 → 消灯 の順に切り替える */
	function toggleLED(dom) {
		let number = parseInt(dom.getAttribute("number") || "0");
		const id = parseInt(dom.getAttribute("value") || "0");
		number++;
		if (number > 6) number = 0;
		const label = byId(`led_number${id}`);
		if (label) label.innerText = String(number);
		const target = core(id);
		target.commands.setLED(number !== 0, number).catch((error) => target.reportError(error));
		dom.setAttribute("number", String(number));
	}
	/** 接続トグルをオフ表示にする */
	function setHeaderStatusOffline(id) {
		const sw = byId(`switch_ble${id}`);
		if (sw) sw.checked = false;
	}
	/** buildElement の別名 */
	var CTbuildElement = buildElement;
	// src/toolkit/insole-toolkit.ts
	/**
	* InsoleToolkit — ORPHE INSOLE の接続 GUI（Bootstrap 5 + bootstrap-icons 前提）。
	*
	* buildInsoleToolkit() を呼ぶだけで、接続トグル・周波数・左右バッジ・バッテリー・FW バージョン・
	* 再接続ステータス・設定モーダル（出力選択 / Realtime・FIFO / ストリーミング形式）を生成する。
	* 計測の状態管理は InsoleToolkitSession が持ち、getInsoleToolkitSession() で取り出せる。
	* 操作対象は insoles[0] / [1]。要素は OrpheCoreInsole（insoleProfile）なので、
	* `insoles[0].on('press', …)` / `insoles[0].onEvent('onConnect', …)` / `insoles[0].commands` で使う。
	*/
	var insole_toolkit_exports = /* @__PURE__ */ __exportAll({
		ITbuildElement: () => ITbuildElement,
		buildInsoleToolkit: () => buildInsoleToolkit,
		changeInsoleDataOutputs: () => changeInsoleDataOutputs,
		changeInsoleSensorDataMode: () => changeInsoleSensorDataMode,
		changeInsoleStreamingMode: () => changeInsoleStreamingMode,
		getInsoleToolkitSession: () => getInsoleToolkitSession,
		insoleToolkitSessions: () => insoleToolkitSessions,
		insoles: () => insoles,
		installInsoleToolkitCallbacks: () => installInsoleToolkitCallbacks,
		isInsoleToolkitUserCancel: () => isInsoleToolkitUserCancel,
		resetInsoleModule: () => resetInsoleModule,
		setInsoleHeaderStatusOffline: () => setInsoleHeaderStatusOffline,
		syncInsoleToolkitControls: () => syncInsoleToolkitControls,
		toggleInsoleModule: () => toggleInsoleModule,
		updateInsoleBatteryInfo: () => updateInsoleBatteryInfo,
		updateInsoleFirmwareBadge: () => updateInsoleFirmwareBadge,
		updateInsoleLRBadge: () => updateInsoleLRBadge,
		updateInsoleModalParameters: () => updateInsoleModalParameters
	});
	/** シミュレータに差し替えたスロットと、そのとき使ったシミュレータ設定（比較用の JSON） */
	var simulatedSlots = /* @__PURE__ */ new Map();
	function createToolkitInsole(id) {
		return new src_index_ts.OrpheCoreInsole({
			profile: (0, src_index_ts.insoleProfile)(),
			id,
			deviceGuard: duplicateDeviceGuard(() => insoles, id, "ORPHE INSOLE"),
			events: { onError: (error) => console.error("InsoleToolkit:", error) }
		});
	}
	/** 操作対象の ORPHE INSOLE（最大 2 足） */
	var insoles = [createToolkitInsole(0), createToolkitInsole(1)];
	/** buildInsoleToolkit() が生成したデバイス別セッション */
	var insoleToolkitSessions = [null, null];
	var MODE_NOTE = "Realtime Raw and Step Analysis can run together. FIFO is lossless Raw recording and runs alone.";
	var siteProviders = /* @__PURE__ */ new Map();
	var sessionsByInsole = /* @__PURE__ */ new WeakMap();
	var callbacksInstalled = /* @__PURE__ */ new WeakSet();
	function insole(no) {
		const target = insoles[no];
		if (!target) throw new RangeError(`InsoleToolkit: insole_id ${no} is out of range.`);
		return target;
	}
	/**
	* インソール操作 GUI を生成する。
	* @param parent_element InsoleToolkit を追加する親要素
	* @param title トグルボタンの横に表示するタイトル
	* @param insole_id 0 または 1
	* @param options sensorDataMode / outputs / profile / fifo / gait / simulator と begin() のオプション。
	*   fifo: false / gait: false でその機能を設定画面から選べなくする。
	*   simulator: true で実機の代わりに createInsoleSimulator() の擬似 INSOLE を使う。
	*   simulator: { firmware: 'O-L4R5-35xx-BC-INSL-1-0001-20261005-01', preset: 'walk' } のように
	*   createInsoleSimulator() の設定も渡せる（FW 名で圧力配置 INSL1.0 / INSL1.1 を切り替えられる）。
	*   同じスロットで設定を変えて呼び直すと、シミュレータを作り直す（同じ設定なら作り直さない）。
	*/
	function buildInsoleToolkit(parent_element, title, insole_id = 0, options = {}) {
		if (options.profile !== void 0) {
			const initialProfile = (0, src_index_ts.resolveInsoleToolkitProfile)(options.profile);
			options.streamingMode = initialProfile.streamingMode;
			options.sensorDataMode = initialProfile.sensorDataMode;
			options.outputs = { ...initialProfile.outputs };
		}
		if (typeof options.streamingMode === "undefined") options.streamingMode = 4;
		if (typeof options.autoReconnect === "undefined") options.autoReconnect = true;
		if (typeof options.sensorDataMode === "undefined") options.sensorDataMode = "realtime";
		if (typeof options.outputs === "undefined") options.outputs = {
			sensorValues: true,
			stepAnalysis: false
		};
		if (options.simulator) {
			const simulatorOptions = options.simulator === true ? {} : options.simulator;
			const settingsKey = JSON.stringify(simulatorOptions);
			if (simulatedSlots.get(insole_id) !== settingsKey) {
				if (simulatedSlots.has(insole_id)) insoles[insole_id]?.reset();
				insoles[insole_id] = (0, src_index_ts.createInsoleSimulator)(insole_id, simulatorOptions, { events: { onError: (error) => console.error("InsoleToolkit:", error) } });
				simulatedSlots.set(insole_id, settingsKey);
			}
		}
		const adapters = {
			FifoClass: options.fifo === false ? null : src_index_ts.FifoRecorder,
			GaitClass: options.gait === false ? null : src_index_ts.InsoleGait
		};
		const session = new src_index_ts.InsoleToolkitSession(insole(insole_id), options, adapters);
		session.addStateListener(() => syncInsoleToolkitControls(insole_id));
		insoleToolkitSessions[insole_id] = session;
		sessionsByInsole.set(insole(insole_id), session);
		if (!siteProviders.has(insole_id)) siteProviders.set(insole_id, () => ({
			toolkit: "insole",
			slot: insole_id,
			profile: getInsoleToolkitSession(insole_id)?.profileId || "custom",
			connected: insole(insole_id).isConnected(),
			mode: `${getInsoleToolkitSession(insole_id)?.sensorDataMode || "realtime"}-${getInsoleToolkitSession(insole_id)?.streamingMode || 4}`,
			firmware: insole(insole_id).isConnected() ? (0, src_index_ts.insoleFirmwareVersion)(insole(insole_id)) || "" : ""
		}));
		toolkitSiteCall(() => site.diagnostics(siteProviders.get(insole_id)));
		const div_form_check = buildElement("div", "", "form-check form-switch d-flex", "", parent_element);
		div_form_check.id = `insole_toolkit${insole_id}`;
		const input = buildElement("input", "", "form-check-input position-relative", "", div_form_check);
		input.setAttribute("type", "checkbox");
		input.setAttribute("role", "switch");
		input.setAttribute("id", `switch_ble${insole_id}`);
		input.setAttribute("value", `${insole_id}`);
		input.setAttribute("aria-label", `Connect ${title}`);
		input.addEventListener("change", function() {
			toggleInsoleModule(this, options);
		});
		buildElement("label", title, "form-check-label ms-1", "", div_form_check);
		const span_group = buildElement("span", "", "", "", div_form_check);
		span_group.id = `ui${insole_id}`;
		span_group.style.visibility = "hidden";
		const span_activity = buildElement("span", `<i class="bi bi-activity position-relative">
        <span class="position-absolute top-0 start-50 translate-middle badge text-muted" style="font-size:0.2em;"
          id="freq${insole_id}">
        </span>
      </i>`, "text-muted ms-1", "", span_group);
		span_activity.id = `icon_bluetooth${insole_id}`;
		const span_lr = buildElement("span", `<span class="badge bg-secondary" id="lr_badge${insole_id}">-</span>`, "ms-1", "", span_group);
		span_lr.id = `icon_lr${insole_id}`;
		span_lr.setAttribute("title", "mount position (L/R)");
		const span_battery = buildElement("span", `<i class="bi bi-battery"></i>`, "text-muted ms-1", "", span_group);
		span_battery.id = `icon_battery${insole_id}`;
		span_battery.setAttribute("insole_id", `${insole_id}`);
		span_battery.addEventListener("click", function() {
			updateInsoleBatteryInfo(span_battery);
		});
		const span_fw = buildElement("span", `<span class="badge bg-light text-secondary border" id="fw_badge${insole_id}"></span>`, "ms-1", "", span_group);
		span_fw.id = `icon_fw${insole_id}`;
		span_fw.style.display = "none";
		span_fw.setAttribute("title", "firmware version");
		const span_reconnect = buildElement("span", `<i class="bi bi-arrow-repeat"></i><span class="small" id="reconnect_text${insole_id}"></span>`, "text-warning ms-1", "", span_group);
		span_reconnect.id = `icon_reconnect${insole_id}`;
		span_reconnect.style.display = "none";
		span_reconnect.setAttribute("title", "auto reconnecting...");
		const span_settings = buildElement("span", `<i class="bi bi-gear"></i>`, "text-muted ms-1", "", span_group);
		span_settings.id = `icon_settings${insole_id}`;
		span_settings.setAttribute("value", `${insole_id}`);
		span_settings.setAttribute("title", `settings for streaming mode.`);
		span_settings.setAttribute("data-bs-toggle", "modal");
		span_settings.setAttribute("data-bs-target", `#settings_modal${insole_id}`);
		span_settings.addEventListener("click", function() {
			updateInsoleModalParameters(insole_id);
		});
		const existingModal = byId(`settings_modal${insole_id}`);
		if (existingModal) existingModal.remove();
		const div_modal = buildElement("div", "", "modal fade", "", document.body);
		div_modal.id = `settings_modal${insole_id}`;
		div_modal.setAttribute("tabindex", "-1");
		div_modal.setAttribute("aria-hidden", "true");
		const div_modal_content = buildElement("div", "", "modal-content", "", buildElement("div", "", "modal-dialog text-dark", "", div_modal));
		buildElement("div", `<h5 class="modal-title"><i class="bi bi-gear"></i> INSOLE0${insole_id} Settings</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>`, "modal-header", "", div_modal_content);
		buildElement("div", `<fieldset class="border rounded p-2 mt-2">
    <legend class="float-none w-auto px-1 mb-1 small">Data Outputs</legend>
    <div class="form-check form-check-inline mb-0">
      <input class="form-check-input" type="checkbox" id="output_sensor_values${insole_id}">
      <label class="form-check-label small" for="output_sensor_values${insole_id}">Raw Sensor Data</label>
    </div>
    <div class="form-check form-check-inline mb-0">
      <input class="form-check-input" type="checkbox" id="output_step_analysis${insole_id}">
      <label class="form-check-label small" for="output_step_analysis${insole_id}">Step Analysis</label>
    </div>
  </fieldset>
  <div class="form-floating mt-2">
    <select class="form-select text-black" id="select_sensor_data_mode${insole_id}">
      <option value="realtime">Realtime</option>
      <option value="fifo">FIFO (gyro + acc + press, no quat)</option>
    </select>
    <label for="select_sensor_data_mode${insole_id}" class="small">Raw Data Acquisition</label>
  </div>
  <div class="form-floating mt-2">
    <select class="form-select text-black" id="select_streaming_mode${insole_id}"
      onchange="changeInsoleStreamingMode(${insole_id}, this);">
      <option value="1">1: quat + gyro + acc (200Hz)</option>
      <option value="3">3: gyro + acc + press (200Hz)</option>
      <option value="4" selected>4: gyro + acc + press + quat (100Hz)</option>
    </select>
    <label for="select_streaming_mode${insole_id}" class="small">Realtime Streaming Format</label>
  </div>
  <div id="toolkit_mode_status${insole_id}" class="small text-muted mt-2" role="status"></div>
  <div id="toolkit_mode_note${insole_id}" class="small text-muted mt-1">
    ${MODE_NOTE}
  </div>
  <div class="row mt-3 small text-muted">
    <div class="col-6">Accelerometer Range: <span id="info_acc_range${insole_id}">-</span> g</div>
    <div class="col-6">Gyroscope Range: <span id="info_gyro_range${insole_id}">-</span> °/s</div>
  </div>
  <div class="row mt-1 small text-muted">
    <div class="col-12">Mount Position: <span id="info_mount_position${insole_id}">-</span></div>
  </div>
  <div class="row mt-1 small text-muted">
    <div class="col-12">Firmware: <span id="info_firmware${insole_id}">-</span></div>
  </div>
  <div class="d-grid gap-2 col-10 mx-auto mt-4">
    <button class="btn btn-warning text-white" type="button" onclick="resetInsoleModule(${insole_id});">Reset
      Analysis Logs</button>
  </div>`, "modal-body", "", div_modal_content);
		const select_mode = div_modal_content.querySelector(`#select_streaming_mode${insole_id}`);
		for (const opt of Array.from(select_mode.options)) opt.selected = parseInt(opt.value) === options.streamingMode;
		const select_sensor_data_mode = div_modal_content.querySelector(`#select_sensor_data_mode${insole_id}`);
		select_sensor_data_mode.value = session.sensorDataMode;
		const output_sensor_values = div_modal_content.querySelector(`#output_sensor_values${insole_id}`);
		const output_step_analysis = div_modal_content.querySelector(`#output_step_analysis${insole_id}`);
		output_sensor_values.checked = session.outputs.sensorValues;
		output_step_analysis.checked = session.outputs.stepAnalysis;
		output_sensor_values.addEventListener("change", () => {
			changeInsoleDataOutputs(insole_id);
		});
		output_step_analysis.addEventListener("change", () => {
			changeInsoleDataOutputs(insole_id);
		});
		select_sensor_data_mode.addEventListener("change", function() {
			changeInsoleSensorDataMode(insole_id, this);
		});
		syncInsoleToolkitControls(insole_id);
		appendToolkitFeedback(div_form_check);
	}
	/** 接続トグルが切り替わったときの処理 */
	async function toggleInsoleModule(dom, options = {}) {
		const checked = dom.checked;
		const number = parseInt(dom.value);
		const target = insole(number);
		const session = getInsoleToolkitSession(number);
		if (!session) return;
		dom.disabled = true;
		if (checked) {
			toolkitSiteWatchDisconnect(target);
			const finishSiteConnection = toolkitSiteConnection(target);
			let ret;
			try {
				ret = await session.connect({
					...options,
					forceDeviceSelection: true
				});
			} catch (error) {
				finishSiteConnection(error);
				if (!isInsoleToolkitUserCancel(error)) console.error("toggleInsoleModule connect failed:", error);
				ret = null;
			} finally {
				finishSiteConnection(void 0, target.isConnected());
			}
			if (!ret) {
				const sw = byId(`switch_ble${number}`);
				if (sw) sw.checked = false;
				dom.disabled = false;
				syncInsoleToolkitControls(number);
				return;
			}
			const ui = byId(`ui${number}`);
			if (ui) ui.style.visibility = "visible";
			updateInsoleLRBadge(number);
			updateInsoleFirmwareBadge(number);
			installInsoleToolkitCallbacks(target, session);
		} else try {
			await session.disconnect();
		} catch (error) {
			console.error("toggleInsoleModule disconnect failed:", error);
		} finally {
			const ui = byId(`ui${number}`);
			if (ui) ui.style.visibility = "hidden";
		}
		dom.disabled = false;
		syncInsoleToolkitControls(number);
	}
	/** Toolkit の表示更新をデバイスのイベントへ購読する（1 デバイス 1 回。利用者の購読とは独立） */
	function installInsoleToolkitCallbacks(target, session) {
		sessionsByInsole.set(target, session);
		if (callbacksInstalled.has(target)) return;
		callbacksInstalled.add(target);
		const id = target.id;
		target.on("ble_frequency", (freq) => {
			const el = byId(`freq${id}`);
			if (el) el.innerHTML = `${Math.floor(freq)} Hz`;
		});
		target.onEvent("onDisconnect", () => {
			sessionsByInsole.get(target)?.markDisconnected();
		});
		target.onEvent("onReconnectAttempt", (info) => {
			const icon = byId(`icon_reconnect${id}`);
			const text = byId(`reconnect_text${id}`);
			if (icon) icon.style.display = "";
			if (text) text.innerText = `${info.attempt}/${info.maxAttempts}`;
		});
		target.onEvent("onReconnectSuccess", () => {
			const icon = byId(`icon_reconnect${id}`);
			if (icon) icon.style.display = "none";
			updateInsoleLRBadge(id);
			updateInsoleFirmwareBadge(id);
		});
		target.onEvent("onReconnectFailed", () => {
			const icon = byId(`icon_reconnect${id}`);
			if (icon) icon.style.display = "none";
			sessionsByInsole.get(target)?.markDisconnected();
			setInsoleHeaderStatusOffline(id);
			const ui = byId(`ui${id}`);
			if (ui) ui.style.visibility = "hidden";
		});
	}
	/** chooser のキャンセルかどうか */
	function isInsoleToolkitUserCancel(error) {
		const message = error && error.message ? error.message : String(error || "");
		return Boolean(error && error.name === "NotFoundError") || /cancelled|canceled|chooser/i.test(message);
	}
	/** device_information.mount_position（bit0: 0=LEFT, 1=RIGHT）から左右バッジを更新する */
	function updateInsoleLRBadge(no) {
		const badge = byId(`lr_badge${no}`);
		if (!badge) return;
		const info = insole(no).profile.device_information;
		if (!info || typeof info.mount_position === "undefined") {
			badge.innerText = "-";
			return;
		}
		const isRight = (info.mount_position & 1) === 1;
		badge.innerText = isRight ? "R" : "L";
		badge.classList.remove("bg-secondary");
		badge.classList.add(isRight ? "bg-primary" : "bg-success");
	}
	/**
	* FW バージョンバッジを更新する。取得できない FW・環境では非表示のまま。
	* Step Analysis 未確認の既知 FW は警告色で表示する。
	*/
	async function updateInsoleFirmwareBadge(no) {
		const badge = byId(`fw_badge${no}`);
		const wrap = byId(`icon_fw${no}`);
		if (!badge || !wrap) return;
		const version = (0, src_index_ts.insoleFirmwareVersion)(insole(no));
		if (!version) {
			badge.innerText = "";
			wrap.style.display = "none";
			return;
		}
		badge.innerText = `FW ${version}`;
		wrap.style.display = "";
		if (src_index_ts.INSOLE_TOOLKIT_STEP_UNSUPPORTED_FW.includes(version)) {
			badge.classList.remove("bg-light", "text-secondary");
			badge.classList.add("bg-warning", "text-dark");
			wrap.setAttribute("title", `firmware ${version}: Step Analysis通知が確認できていないFWです（FW更新を検討してください）`);
		} else {
			badge.classList.remove("bg-warning", "text-dark");
			badge.classList.add("bg-light", "text-secondary");
			wrap.setAttribute("title", "firmware version");
		}
	}
	/**
	* buildInsoleToolkit() が生成したデバイス別セッションを返す。
	* 独自の記録 UI もこのセッション経由で操作すると、設定モーダルと通知の所有状態を共有できる。
	*/
	function getInsoleToolkitSession(no) {
		return insoleToolkitSessions[no] || null;
	}
	/** 設定モーダルの出力選択（Raw / Step Analysis）が変わったときの処理 */
	async function changeInsoleDataOutputs(no) {
		const session = getInsoleToolkitSession(no);
		if (!session) return;
		const sensorValues = byId(`output_sensor_values${no}`);
		const stepAnalysis = byId(`output_step_analysis${no}`);
		try {
			await session.setOutputs({
				sensorValues: !!(sensorValues && sensorValues.checked),
				stepAnalysis: !!(stepAnalysis && stepAnalysis.checked)
			});
		} catch (error) {
			if (error && error.code !== "NO_DATA_OUTPUT") console.error("changeInsoleDataOutputs failed:", error);
		} finally {
			syncInsoleToolkitControls(no);
		}
	}
	/** 設定モーダルの取得経路（Realtime / FIFO）が変わったときの処理 */
	async function changeInsoleSensorDataMode(no, dom) {
		const session = getInsoleToolkitSession(no);
		if (!session) return;
		try {
			await session.setSensorDataMode(dom.value);
		} catch (error) {
			console.error("changeInsoleSensorDataMode failed:", error);
		} finally {
			syncInsoleToolkitControls(no);
		}
	}
	/** 設定モーダルのストリーミング形式が変わったときの処理 */
	async function changeInsoleStreamingMode(no, dom) {
		const mode = parseInt(dom.value);
		const session = getInsoleToolkitSession(no);
		if (!session) return;
		try {
			await session.setStreamingMode(mode);
		} catch (error) {
			console.error("changeInsoleStreamingMode failed:", error);
		} finally {
			syncInsoleToolkitControls(no);
		}
	}
	/** 設定モーダルの各コントロールをセッションの状態に合わせる */
	function syncInsoleToolkitControls(no) {
		const session = getInsoleToolkitSession(no);
		if (!session || typeof document === "undefined") return;
		const state = session.snapshot();
		const sensorValues = byId(`output_sensor_values${no}`);
		const stepAnalysis = byId(`output_step_analysis${no}`);
		const sensorDataMode = byId(`select_sensor_data_mode${no}`);
		const streamingMode = byId(`select_streaming_mode${no}`);
		const status = byId(`toolkit_mode_status${no}`);
		const note = byId(`toolkit_mode_note${no}`);
		if (sensorValues) {
			if (!state.transitioning) sensorValues.checked = state.outputs.sensorValues;
			sensorValues.disabled = state.transitioning || state.measurementPhase !== "idle";
		}
		if (stepAnalysis) {
			if (!state.transitioning) stepAnalysis.checked = state.outputs.stepAnalysis;
			const fifoSelected = state.outputs.sensorValues && state.sensorDataMode === "fifo";
			stepAnalysis.disabled = state.transitioning || state.measurementPhase !== "idle" || !state.supportsStepAnalysis || fifoSelected;
			stepAnalysis.title = !state.supportsStepAnalysis ? "Step Analysis is not available for this device." : fifoSelected ? "Step Analysis is available with Realtime Raw, not FIFO." : "";
		}
		if (sensorDataMode) {
			if (!state.transitioning) sensorDataMode.value = state.sensorDataMode;
			sensorDataMode.disabled = state.transitioning || state.measurementPhase !== "idle" || !state.outputs.sensorValues;
			const fifoOption = Array.from(sensorDataMode.options).find((option) => option.value === "fifo");
			if (fifoOption) {
				fifoOption.disabled = !state.supportsFifo || state.outputs.stepAnalysis;
				fifoOption.title = state.outputs.stepAnalysis ? "Turn off Step Analysis before selecting FIFO." : "";
			}
		}
		if (streamingMode) {
			if (!state.transitioning) streamingMode.value = String(state.streamingMode);
			streamingMode.disabled = state.transitioning || state.measurementPhase !== "idle" || !state.outputs.sensorValues || state.sensorDataMode === "fifo";
		}
		if (status) {
			status.classList.toggle("text-danger", !!state.lastError);
			status.classList.toggle("text-muted", !state.lastError);
			if (state.measurementPhase === "draining") status.innerText = "Recording stopped. Recovering the remaining FIFO samples…";
			else if (state.measurementPhase === "recording") status.innerText = `Recording: ${state.profile?.label || state.profileId}`;
			else if (state.transitioning) status.innerText = "Switching data mode…";
			else if (state.lastError) status.innerText = state.lastError.message || String(state.lastError);
			else if (!state.connected) status.innerText = "Changes apply on the next connection.";
			else if (!state.outputs.sensorValues) status.innerText = "Active: Step Analysis only";
			else if (state.sensorDataMode === "fifo" && !state.fifoActive) status.innerText = "FIFO stopped. Select Realtime, then FIFO, to restart.";
			else status.innerText = `Active: ${state.sensorDataMode === "fifo" ? "FIFO Raw Data" : "Realtime Raw Data"}${state.outputs.stepAnalysis ? " + Step Analysis" : ""}`;
		}
		if (note) {
			const unavailable = [];
			if (!state.supportsFifo) unavailable.push("FIFO is not available.");
			if (!state.supportsStepAnalysis) unavailable.push("Step Analysis is not available.");
			note.innerText = unavailable.length ? unavailable.join(" ") : MODE_NOTE;
		}
	}
	/** 設定モーダルのレンジ・取り付け位置・FW 表示を更新する */
	async function updateInsoleModalParameters(no) {
		const obj = await insole(no).commands.readDeviceInformation();
		const ACC_RANGE = {
			0: 2,
			1: 4,
			2: 8,
			3: 16
		};
		const GYRO_RANGE = {
			0: 250,
			1: 500,
			2: 1e3,
			3: 2e3
		};
		const acc_el = byId(`info_acc_range${no}`);
		const gyro_el = byId(`info_gyro_range${no}`);
		const mount_el = byId(`info_mount_position${no}`);
		if (acc_el) acc_el.innerText = String(ACC_RANGE[obj.range.acc] ?? obj.range.acc);
		if (gyro_el) gyro_el.innerText = String(GYRO_RANGE[obj.range.gyro] ?? obj.range.gyro);
		if (mount_el) {
			const isRight = (obj.mount_position & 1) === 1;
			const isInstep = (obj.mount_position & 2) === 2;
			mount_el.innerText = `${isRight ? "RIGHT" : "LEFT"} / ${isInstep ? "instep(足背)" : "plantar(足底)"}`;
		}
		const fw_el = byId(`info_firmware${no}`);
		if (fw_el) fw_el.innerText = (0, src_index_ts.insoleFirmwareVersion)(insole(no)) || "unknown";
		syncInsoleToolkitControls(no);
		updateInsoleLRBadge(no);
		updateInsoleFirmwareBadge(no);
	}
	/** インソールの解析ログをリセットする */
	function resetInsoleModule(id) {
		const target = insole(id);
		target.commands.resetAnalysisLogs().catch((error) => target.reportError(error));
	}
	/** バッテリー残量（3 段階）に合わせてアイコンを更新する */
	async function updateInsoleBatteryInfo(dom) {
		const number = parseInt(dom.getAttribute("insole_id") || "0");
		const obj = await insole(number).commands.readDeviceInformation();
		let str_battery_status;
		if (obj.battery == 0) str_battery_status = "empty";
		else if (obj.battery == 1) str_battery_status = "normal";
		else if (obj.battery == 2) str_battery_status = "full";
		const el = byId(`icon_battery${number}`);
		if (!el) return;
		el.setAttribute("title", `${str_battery_status}`);
		if (obj.battery == 0) {
			el.innerHTML = "<i class=\"bi bi-battery\"></i>";
			el.classList.add("text-warning");
		} else if (obj.battery == 1) el.innerHTML = "<i class=\"bi bi-battery-half\"></i>";
		else if (obj.battery == 2) el.innerHTML = "<i class=\"bi bi-battery-full\"></i>";
	}
	/** 接続トグルをオフ表示にする */
	function setInsoleHeaderStatusOffline(id) {
		const el = byId(`switch_ble${id}`);
		if (el) el.checked = false;
	}
	/** buildElement の別名 */
	var ITbuildElement = buildElement;
	// src/toolkit/core-companion-toolkit.ts
	/**
	* CoreCompanionToolkit — INSOLE のページに ORPHE CORE を 1 台だけ同居させる接続 GUI。
	*
	* 生成する CORE は orpheCore（insoles / cores とは独立したインスタンス）。
	* chooser は名前（既定 'CR-'）とサービス UUID のどちらでも CORE を拾う。
	* orpheCore は OrpheCoreInsole（coreProfile）なので、`orpheCore.on('converted_acc', …)` で使う。
	*/
	var core_companion_toolkit_exports = /* @__PURE__ */ __exportAll({
		CCTbuildElement: () => CCTbuildElement,
		buildCoreCompanionToolkit: () => buildCoreCompanionToolkit,
		changeCoreCompanionNotification: () => changeCoreCompanionNotification,
		coreCompanionPromiseWithTimeout: () => coreCompanionPromiseWithTimeout,
		isOrpheCoreSdkLoaded: () => isOrpheCoreSdkLoaded,
		orpheCore: () => orpheCore,
		resetCoreCompanionAnalysisLogs: () => resetCoreCompanionAnalysisLogs,
		resetCoreCompanionAttitude: () => resetCoreCompanionAttitude,
		setCoreCompanionStatusOffline: () => setCoreCompanionStatusOffline,
		setOrpheCore: () => setOrpheCore$1,
		toggleCoreCompanion: () => toggleCoreCompanion,
		toggleCoreCompanionLED: () => toggleCoreCompanionLED,
		updateCoreCompanionBatteryInfo: () => updateCoreCompanionBatteryInfo,
		updateCoreCompanionModalParameters: () => updateCoreCompanionModalParameters
	});
	/** buildCoreCompanionToolkit() が生成した ORPHE CORE（未生成なら null） */
	var orpheCore = null;
	var companionOptions = {};
	var ledOn = false;
	var companionDiagnostics = () => ({
		toolkit: "companion",
		slot: 0,
		profile: "core",
		connected: !!orpheCore?.isConnected(),
		mode: companionOptions.notification || "STEP_ANALYSIS_AND_SENSOR_VALUES",
		firmware: orpheCore?.isConnected() ? orpheCore.firmware?.name || "" : ""
	});
	/** CORE の SDK が使える状態か */
	function isOrpheCoreSdkLoaded() {
		return typeof src_index_ts.OrpheCoreInsole === "function";
	}
	/**
	* ORPHE CORE 1 台分の接続 GUI を生成する。
	* @returns 生成した ORPHE CORE インスタンス（orpheCore と同一）
	*/
	function buildCoreCompanionToolkit(parent_element, title, options = {}) {
		if (typeof options.notification === "undefined") options.notification = "STEP_ANALYSIS_AND_SENSOR_VALUES";
		if (typeof options.range === "undefined") options.range = {
			acc: 16,
			gyro: 2e3
		};
		if (typeof options.autoReconnect === "undefined") options.autoReconnect = false;
		if (typeof options.connectTimeoutMs === "undefined") options.connectTimeoutMs = 2e4;
		if (typeof options.chooserNamePrefix === "undefined") options.chooserNamePrefix = "CR-";
		if (!orpheCore) {
			orpheCore = new src_index_ts.OrpheCoreInsole({
				profile: (0, src_index_ts.coreProfile)({ namePrefix: options.chooserNamePrefix }),
				id: 0,
				events: { onError: (error) => console.error("CoreCompanionToolkit:", error) }
			});
			wireCompanionUi(orpheCore);
		} else orpheCore.profile.setNamePrefix(options.chooserNamePrefix);
		companionOptions = options;
		toolkitSiteCall(() => site.diagnostics(companionDiagnostics));
		const div_form_check = buildElement("div", "", "form-check form-switch d-flex", "", parent_element);
		div_form_check.id = "core_toolkit0";
		const input = buildElement("input", "", "form-check-input position-relative", "", div_form_check);
		input.setAttribute("type", "checkbox");
		input.setAttribute("role", "switch");
		input.setAttribute("id", "switch_core0");
		input.addEventListener("change", function() {
			toggleCoreCompanion(this);
		});
		buildElement("label", title, "form-check-label ms-1", "", div_form_check);
		const span_group = buildElement("span", "", "", "", div_form_check);
		span_group.id = "ui_core0";
		span_group.style.visibility = "hidden";
		const span_activity = buildElement("span", `<i class="bi bi-activity position-relative">
        <span class="position-absolute top-0 start-50 translate-middle badge text-muted" style="font-size:0.2em;"
          id="freq_core0">
        </span>
      </i>`, "text-muted ms-1", "", span_group);
		span_activity.id = "icon_bluetooth_core0";
		const span_battery = buildElement("span", `<i class="bi bi-battery"></i>`, "text-muted ms-1", "", span_group);
		span_battery.id = "icon_battery_core0";
		span_battery.addEventListener("click", function() {
			updateCoreCompanionBatteryInfo();
		});
		const span_led = buildElement("span", `<i class="bi bi-lightbulb"></i>`, "text-muted ms-1", "", span_group);
		span_led.id = "icon_led_core0";
		span_led.setAttribute("title", "toggle LED");
		span_led.addEventListener("click", function() {
			toggleCoreCompanionLED();
		});
		const span_settings = buildElement("span", `<i class="bi bi-gear"></i>`, "text-muted ms-1", "", span_group);
		span_settings.id = "icon_settings_core0";
		span_settings.setAttribute("title", "settings for ORPHE CORE");
		span_settings.setAttribute("data-bs-toggle", "modal");
		span_settings.setAttribute("data-bs-target", "#settings_modal_core0");
		span_settings.addEventListener("click", function() {
			updateCoreCompanionModalParameters();
		});
		const div_modal = buildElement("div", "", "modal fade", "", span_group);
		div_modal.id = "settings_modal_core0";
		div_modal.setAttribute("tabindex", "-1");
		div_modal.setAttribute("aria-hidden", "true");
		const div_modal_content = buildElement("div", "", "modal-content", "", buildElement("div", "", "modal-dialog text-dark", "", div_modal));
		buildElement("div", `<h5 class="modal-title"><i class="bi bi-gear"></i> ORPHE CORE Settings</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>`, "modal-header", "", div_modal_content);
		buildElement("div", `<div class="form-floating mt-2">
    <select class="form-select text-black" id="select_core_notification0"
      onchange="changeCoreCompanionNotification(this);">
      <option value="STEP_ANALYSIS">STEP_ANALYSIS (gait/stride, ~30Hz)</option>
      <option value="SENSOR_VALUES">SENSOR_VALUES (acc/gyro/quat, 50-200Hz)</option>
      <option value="STEP_ANALYSIS_AND_SENSOR_VALUES">STEP_ANALYSIS + SENSOR_VALUES</option>
    </select>
    <label for="select_core_notification0" class="small">Notification Type (次回接続時に反映)</label>
  </div>
  <div class="row mt-3 small text-muted">
    <div class="col-6">Accelerometer Range: <span id="info_core_acc_range0">-</span> g</div>
    <div class="col-6">Gyroscope Range: <span id="info_core_gyro_range0">-</span> °/s</div>
  </div>
  <div class="d-grid gap-2 col-10 mx-auto mt-4">
    <button class="btn btn-secondary" type="button" onclick="resetCoreCompanionAttitude();">Reset Attitude</button>
    <button class="btn btn-warning text-white" type="button" onclick="resetCoreCompanionAnalysisLogs();">Reset
      Analysis Logs</button>
  </div>`, "modal-body", "", div_modal_content);
		const select_notify = div_modal_content.querySelector("#select_core_notification0");
		if (select_notify) for (const opt of Array.from(select_notify.options)) opt.selected = opt.value === options.notification;
		appendToolkitFeedback(div_form_check);
		return orpheCore;
	}
	/** 接続トグルが切り替わったときの処理 */
	async function toggleCoreCompanion(dom) {
		const core = orpheCore;
		if (!core) return;
		const options = companionOptions;
		if (dom.checked) {
			toolkitSiteWatchDisconnect(core);
			const finishSiteConnection = toolkitSiteConnection(core);
			let ret = null;
			try {
				ret = await coreCompanionPromiseWithTimeout(core.begin(options.notification, {
					range: options.range,
					autoReconnect: options.autoReconnect,
					forceDeviceSelection: true
				}), options.connectTimeoutMs);
			} catch (error) {
				finishSiteConnection(error);
				if (!isCoreCompanionUserCancel(error)) console.error("toggleCoreCompanion connect failed:", error);
				ret = null;
			} finally {
				finishSiteConnection(ret ? void 0 : { name: "TimeoutError" }, !!ret && core.isConnected());
			}
			if (!ret) {
				const sw = byId("switch_core0");
				if (sw) sw.checked = false;
				return;
			}
			const ui = byId("ui_core0");
			if (ui) ui.style.visibility = "visible";
			wireCompanionUi(core);
		} else {
			core.reset();
			const ui = byId("ui_core0");
			if (ui) ui.style.visibility = "hidden";
		}
	}
	var wiredCompanions = /* @__PURE__ */ new WeakSet();
	/** 周波数表示と切断時の UI 戻しを購読する（インスタンスごとに 1 回。利用者の購読とは独立） */
	function wireCompanionUi(core) {
		if (wiredCompanions.has(core)) return;
		wiredCompanions.add(core);
		core.on("ble_frequency", (freq) => {
			const el = byId("freq_core0");
			if (el) el.innerHTML = `${Math.floor(freq)} Hz`;
		});
		core.onEvent("onDisconnect", () => setCoreCompanionStatusOffline());
	}
	/** timeoutMs 経過で null に解決する begin() 用のガード（0 以下なら待つだけ） */
	function coreCompanionPromiseWithTimeout(promise, timeoutMs) {
		if (!timeoutMs || timeoutMs <= 0) return promise;
		let timer;
		const timeout = new Promise((resolve) => {
			timer = setTimeout(() => {
				console.warn(`CoreCompanionToolkit: begin() が ${timeoutMs}ms 以内に完了しませんでした。接続失敗として扱います。`);
				resolve(null);
			}, timeoutMs);
		});
		return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
	}
	function isCoreCompanionUserCancel(error) {
		const message = error && error.message ? error.message : String(error || "");
		return Boolean(error && error.name === "NotFoundError") || /cancelled|canceled|chooser|User cancel/i.test(message);
	}
	/** 通知の種類を変える（接続中の通知は切り替えず、次回接続時に反映する） */
	function changeCoreCompanionNotification(dom) {
		if (!orpheCore) return;
		companionOptions.notification = dom.value;
	}
	/** 設定モーダルのレンジ表示を更新する */
	async function updateCoreCompanionModalParameters() {
		if (!orpheCore) return;
		try {
			const obj = await orpheCore.commands.readDeviceInformation();
			const ACC_RANGE = {
				0: 2,
				1: 4,
				2: 8,
				3: 16
			};
			const GYRO_RANGE = {
				0: 250,
				1: 500,
				2: 1e3,
				3: 2e3
			};
			const acc_el = byId("info_core_acc_range0");
			const gyro_el = byId("info_core_gyro_range0");
			if (acc_el) acc_el.innerText = String(ACC_RANGE[obj.range.acc] ?? obj.range.acc);
			if (gyro_el) gyro_el.innerText = String(GYRO_RANGE[obj.range.gyro] ?? obj.range.gyro);
		} catch (error) {
			console.error("updateCoreCompanionModalParameters failed:", error);
		}
	}
	/** バッテリー残量（3 段階）に合わせてアイコンを更新する */
	async function updateCoreCompanionBatteryInfo() {
		if (!orpheCore) return;
		try {
			const obj = await orpheCore.commands.readDeviceInformation();
			let str_battery_status;
			if (obj.battery == 0) str_battery_status = "empty";
			else if (obj.battery == 1) str_battery_status = "normal";
			else if (obj.battery == 2) str_battery_status = "full";
			const el = byId("icon_battery_core0");
			if (!el) return;
			el.setAttribute("title", `${str_battery_status}`);
			if (obj.battery == 0) {
				el.innerHTML = "<i class=\"bi bi-battery\"></i>";
				el.classList.add("text-warning");
			} else if (obj.battery == 1) el.innerHTML = "<i class=\"bi bi-battery-half\"></i>";
			else if (obj.battery == 2) el.innerHTML = "<i class=\"bi bi-battery-full\"></i>";
		} catch (error) {
			console.error("updateCoreCompanionBatteryInfo failed:", error);
		}
	}
	/** LED のオン・オフを切り替える（pattern 0 固定） */
	function toggleCoreCompanionLED() {
		if (!orpheCore) return;
		ledOn = !ledOn;
		const core = orpheCore;
		core.commands.setLED(ledOn, 0).catch((error) => core.reportError(error));
		const el = byId("icon_led_core0");
		if (el) el.innerHTML = ledOn ? "<i class=\"bi bi-lightbulb-fill\"></i>" : "<i class=\"bi bi-lightbulb\"></i>";
	}
	/** 姿勢（quaternion）の基準をリセットする */
	function resetCoreCompanionAttitude() {
		if (!orpheCore) return;
		const core = orpheCore;
		core.commands.resetAttitude().catch((error) => core.reportError(error));
	}
	/** CORE の解析ログをリセットする */
	function resetCoreCompanionAnalysisLogs() {
		if (!orpheCore) return;
		const core = orpheCore;
		core.commands.resetAnalysisLogs().catch((error) => core.reportError(error));
	}
	/** トグルをオフにして UI を隠す */
	function setCoreCompanionStatusOffline() {
		const sw = byId("switch_core0");
		if (sw) sw.checked = false;
		const ui = byId("ui_core0");
		if (ui) ui.style.visibility = "hidden";
	}
	/** テスト用: 生成済みの orpheCore を差し替える */
	function setOrpheCore$1(core) {
		orpheCore = core;
		if (core) wireCompanionUi(core);
		ledOn = false;
	}
	/** buildElement の別名 */
	var CCTbuildElement = buildElement;
	// src/toolkit/entry.ts
	/**
	* `<script src="orphe-core-insole-toolkit.js">` で読み込むファイルのエントリ。
	* 先に orphe-core-insole.js を読み込んでおくこと。buildCoreToolkit() などをグローバルに置く
	* （設定モーダルの onchange 属性からも呼ばれる）。
	*/
	var globals = globalThis;
	var { orpheCore: _orpheCore, setOrpheCore, ...companion } = core_companion_toolkit_exports;
	Object.assign(globals, core_toolkit_exports, insole_toolkit_exports, companion, {
		InsoleToolkitSession: src_index_ts.InsoleToolkitSession,
		INSOLE_TOOLKIT_PROFILES: src_index_ts.INSOLE_TOOLKIT_PROFILES,
		INSOLE_TOOLKIT_STEP_UNSUPPORTED_FW: src_index_ts.INSOLE_TOOLKIT_STEP_UNSUPPORTED_FW,
		resolveInsoleToolkitProfile: src_index_ts.resolveInsoleToolkitProfile,
		normalizeInsoleToolkitConfiguration: src_index_ts.normalizeInsoleToolkitConfiguration,
		normalizeInsoleToolkitOutputs: src_index_ts.normalizeInsoleToolkitOutputs,
		normalizeInsoleSensorDataMode: src_index_ts.normalizeInsoleSensorDataMode,
		insoleToolkitMeasurementToCSV: src_index_ts.insoleToolkitMeasurementToCSV
	});
	Object.defineProperty(globalThis, "orpheCore", {
		configurable: true,
		get: () => orpheCore,
		set: (core) => setOrpheCore(core)
	});
	exports.configureOrpheSite = configureOrpheSite;
	exports.site = site;
	return exports;
})({}, OrpheCoreInsoleJS);
