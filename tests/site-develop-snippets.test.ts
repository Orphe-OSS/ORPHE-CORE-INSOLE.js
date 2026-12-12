import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { Window } from 'happy-dom';
import * as SDK from '../src/index.ts';
import { MockBluetooth, MemoryStorage, waitFor } from './helpers/mock-bluetooth.ts';
import { mockCoreDevice } from './helpers/core-device.ts';
import { mockInsoleDevice } from './helpers/insole-device.ts';
// Load the import-free data module without requiring a generated declaration file.
const contentModule = '../site-content/develop.mjs';
const { default: page } = await import(contentModule);

const root = fileURLToPath(new URL('../', import.meta.url));
const snippets: Array<{ name: string; lang: string; code: string }> = [];
function collect(value: unknown) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach(collect); return; }
  const block = value as Record<string, any>;
  if (block.type === 'code') {
    const variants = typeof block.code === 'string' ? { shared: block.code } : block.code;
    for (const [language, code] of Object.entries(variants)) {
      snippets.push({ name: `${block.title?.en ?? 'code'} / ${language}`, lang: block.lang, code: String(code) });
    }
  }
  Object.values(block).forEach(collect);
}
collect(page);
const scripts = snippets.flatMap((snippet) => snippet.lang === 'js' ? [snippet] : snippet.lang === 'html'
  ? [...snippet.code.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((match, i) => ({ ...snippet, code: match[1]!, name: `${snippet.name} script ${i}` })) : []);

for (const snippet of scripts) {
  test(`Build snippet parses: ${snippet.name}`, () => {
    // The single ESM example imports a built vendor path; parse its body as a script too.
    const text = snippet.code.replace(/^import .* from .*;$/gm, '');
    assert.doesNotThrow(() => new vm.Script(text, { filename: snippet.name }));
  });
}

test('Every SDK identifier, payload, callback and option is checked against source types', () => {
  const options: ts.CompilerOptions = {
    allowJs: true, checkJs: true, noEmit: true, skipLibCheck: true,
    allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: false, types: ['node'], lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
  };
  const files = new Map<string, string>();
  scripts.forEach((snippet, i) => {
    const source = snippet.code.replaceAll("'./vendor/orphe/index.js'", "'../src/index.ts'");
    files.set(path.join(root, `.preview/snippet-${i}.mjs`), `import * as OrpheCoreInsoleJS from '../src/index.ts';\n${source}`);
  });
  // Web Bluetooth's browser property is outside lib.dom, not an SDK escape hatch.
  files.set(path.join(root, '.preview/bluetooth.d.ts'), `interface Navigator { bluetooth?: unknown; }`);
  const host = ts.createCompilerHost(options);
  const read = host.readFile.bind(host), exists = host.fileExists.bind(host);
  host.readFile = (file) => files.get(file) ?? read(file);
  host.fileExists = (file) => files.has(file) || exists(file);
  const program = ts.createProgram([...files.keys()], options, host);
  const errors = ts.getPreEmitDiagnostics(program).filter((d) => d.file && files.has(d.file.fileName));
  const messages = errors.map((d) => `${path.basename(d.file!.fileName)}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
  assert.deepEqual(messages, []);
});

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory()
    ? sourceFiles(path.join(dir, entry.name)) : entry.name.endsWith('.ts') ? [path.join(dir, entry.name)] : []);
}
const sourceText = sourceFiles(path.join(root, 'src')).map((file) => fs.readFileSync(file, 'utf8')).join('\n');
const beginKeys = new Set([...sourceText.matchAll(/\b(?:options|defaults)\.([A-Za-z_\d]+)/g)].map((m) => m[1]));
const modes = new Set([...SDK.CORE_MODES, ...SDK.INSOLE_MODES].map((m) => m.id));
function validateOpenOptions(source: string) {
  const ast = ts.createSourceFile('snippet.js', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'begin') {
      const [mode, options] = node.arguments;
      if (mode && ts.isStringLiteral(mode)) assert.ok(modes.has(mode.text), `Unknown mode: ${mode.text}`);
      if (options && ts.isObjectLiteralExpression(options)) for (const prop of options.properties) {
        if (!ts.isPropertyAssignment(prop)) continue;
        const key = prop.name.getText(ast).replace(/['"]/g, '');
        assert.ok(beginKeys.has(key), `Unknown begin option: ${key}`);
        if (key === 'streamingMode' && ts.isNumericLiteral(prop.initializer)) assert.ok(SDK.INSOLE_STREAMING_MODES[Number(prop.initializer.text)]);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}
test('Open begin options and modes also exist in the implementation (no manual allow-list)', () => {
  scripts.forEach((s) => validateOpenOptions(s.code));
  assert.throws(() => validateOpenOptions("ble.begin('NONEXISTENT_MODE')"));
  assert.throws(() => validateOpenOptions("ble.begin('SENSOR_VALUES', { imaginaryOption: true })"));
  assert.throws(() => validateOpenOptions("ble.begin('SENSOR_VALUES', { streamingMode: 99 })"));
});

test('Browser exports and methods used in examples are real, not test substitutes', () => {
  for (const name of ['OrpheCoreInsole', 'Orphe', 'FifoRecorder', 'InsoleGait']) {
    assert.equal(typeof SDK[name as keyof typeof SDK], 'function');
  }
  const core = new SDK.OrpheCoreInsole({ profile: SDK.coreProfile() });
  const insole = new SDK.OrpheCoreInsole({ profile: SDK.insoleProfile() });
  assert.equal(typeof core.commands.setLED, 'function');
  assert.equal(typeof insole.commands.setDataStreamingMode, 'function');
  assert.equal(typeof SDK.OrpheInsoleUtils.computeCoP, 'function');
  // Source inference above validates all members; runtime checks establish the real export surface.
  for (const snippet of scripts) {
    for (const match of snippet.code.matchAll(/const\s*\{([^}]+)\}\s*=\s*OrpheCoreInsoleJS/g)) {
      for (const name of match[1]!.split(',').map((s) => s.trim())) assert.ok(name in SDK, `Missing export ${name}`);
    }
  }
});

for (const language of ['ja', 'en']) for (const kind of ['core', 'insole']) {
  test(`Hello sensor runs via real SDK + Bluetooth mock: ${kind} / ${language}`, async () => {
    const snippet = snippets.find((s) => s.name === `Hello, sensor · ${kind === 'core' ? 'CORE' : 'INSOLE'} / ${language}`)!;
    assert.ok(snippet);
    const bluetooth = new MockBluetooth();
    const mock = kind === 'core' ? mockCoreDevice() : mockInsoleDevice();
    bluetooth.chooserQueue.push(mock.device);
    const instances: SDK.OrpheCoreInsole<any, any>[] = [];
    class InjectedDevice extends SDK.OrpheCoreInsole<any, any> {
      constructor(options: any) {
        super({ ...options, bluetooth, storage: new MemoryStorage(), wait: async () => {} });
        instances.push(this);
      }
    }
    const window = new Window();
    try {
      window.document.body.innerHTML = snippet.code;
      const inline = window.document.querySelector('script:not([src])')!.textContent!;
      vm.runInNewContext(inline, {
        document: window.document, window: { isSecureContext: true }, navigator: { bluetooth },
        OrpheCoreInsoleJS: { ...SDK, OrpheCoreInsole: InjectedDevice }, console,
      });
      const button = window.document.getElementById('connect')!;
      await (button as unknown as { onclick: () => Promise<void> }).onclick();
      assert.ok(mock.sensor.notifying);
      assert.equal(instances[0]!.profile.kind, kind);
      const packet = new DataView(new ArrayBuffer(kind === 'core' ? 92 : 104));
      packet.setUint8(0, kind === 'core' ? 50 : 56);
      for (let i = 0; i < (kind === 'core' ? 4 : 2); i++) {
        const offset = kind === 'core' ? 22 + 21 * i : 22 + 32 * i;
        packet.setInt16(offset, 16384);
        packet.setInt16(offset + 2, -8192);
        packet.setInt16(offset + 4, 2048);
      }
      if (kind === 'insole') for (let frame = 0; frame < 2; frame++) {
        for (let channel = 0; channel < 6; channel++) packet.setUint16(28 + 32 * frame + 2 * channel, 300 + channel * 100);
      }
      mock.sensor.emit(packet);
      const value = JSON.parse(window.document.getElementById('output')!.textContent!);
      if (kind === 'core') assert.deepEqual(value, { x: 8, y: -4, z: 1, unit: 'G' });
      else assert.deepEqual(value, { values: Array.from({ length: 6 }, (_, i) => SDK.defaultPressureToNewton(300 + i * 100, i)), unit: 'N' });
      await (window.document.getElementById('stop') as unknown as { onclick: () => Promise<void> }).onclick();
      assert.equal(mock.device.gatt.connected, false);
    } finally { instances.forEach((ble) => ble.stop()); await window.happyDOM.close(); }
  });
}

for (const title of ['Hello, sensor · Simulator', 'Replay frames']) {
  test(`Simulator sends values without Bluetooth: ${title}`, async () => {
    const snippet = scripts.find((s) => s.name.startsWith(title))!;
    const window = new Window();
    window.document.body.innerHTML = '<button id="connect"></button><button id="stop"></button><pre id="output"></pre>';
    try {
      vm.runInNewContext(snippet.code, { document: window.document, OrpheCoreInsoleJS: SDK, console });
      await (window.document.getElementById('connect') as unknown as { onclick: () => Promise<void> }).onclick();
      await waitFor(() => window.document.getElementById('output')!.textContent!.includes('values'), 'pressure sample', 3000);
      assert.equal(JSON.parse(window.document.getElementById('output')!.textContent!).values.length, 6);
    } finally {
      await (window.document.getElementById('stop') as unknown as { onclick?: () => Promise<void> }).onclick?.();
      await window.happyDOM.close();
    }
  });
}

test('Unsupported browser is explained without attempting connection', async () => {
  const snippet = scripts.find((s) => s.name.startsWith('Hello, sensor · CORE'))!;
  const window = new Window();
  window.document.body.innerHTML = '<button id="connect"></button><button id="stop"></button><pre id="output"></pre>';
  try {
    vm.runInNewContext(snippet.code, { document: window.document, window: { isSecureContext: true }, navigator: {}, OrpheCoreInsoleJS: SDK });
    await (window.document.getElementById('connect') as unknown as { onclick: () => Promise<void> }).onclick();
    assert.match(window.document.getElementById('output')!.textContent!, /Chrome \/ Edge/);
  } finally { await window.happyDOM.close(); }
});

test('CDN version matches package version; source has no imports and images exist', () => {
  const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  for (const snippet of snippets.filter((s) => s.lang === 'html')) {
    assert.ok(snippet.code.includes(`@v${version}/dist/browser/orphe-core-insole.js`));
  }
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'site-content/develop.mjs'), 'utf8'), /^import\s/m);
  const content = fs.readFileSync(path.join(root, 'site-content/develop.mjs'), 'utf8');
  for (const [, src] of content.matchAll(/'(assets\/images\/[^']+)'/g)) assert.ok(fs.existsSync(path.join(root, src!)), src);
});

test('Recorded CSV replay validates input and receives recorded acceleration', async () => {
  const snippet = scripts.find((s) => s.name.startsWith('Replay a recorded acceleration CSV'))!;
  assert.ok(snippet);
  const window = new Window();
  window.document.body.innerHTML = '<button id="connect"></button><button id="stop"></button><pre id="output"></pre>';
  const csv = 'timestamp_ms,x_G,y_G,z_G\n1000,0.5,-0.25,1\n1005,0.5,-0.25,1\n1010,0.5,-0.25,1\n1015,0.5,-0.25,1';
  const context = vm.createContext({ document: window.document, OrpheCoreInsoleJS: SDK });
  const click = async (id: string) => (window.document.getElementById(id) as unknown as { onclick: () => Promise<void> }).onclick();
  try {
    vm.runInContext(snippet.code, context);
    assert.throws(() => vm.runInContext("parseAccelerationCsv('wrong,header')", context));
    assert.throws(() => vm.runInContext("parseAccelerationCsv('timestamp_ms,x_G,y_G,z_G\\n1,,0,0')", context));
    await click('connect');
    assert.match(window.document.getElementById('output')!.textContent!, /Choose a CSV/);
    Object.defineProperty(window.document.querySelector('input'), 'files', { value: [{ size: csv.length, text: async () => csv }] });
    await click('connect');
    await waitFor(() => window.document.getElementById('output')!.textContent!.includes('replay'), 'recorded acceleration', 3000);
    const value = JSON.parse(window.document.getElementById('output')!.textContent!);
    assert.deepEqual(value, { x: 0.5, y: -0.25, z: 1, unit: 'G', mode: 'replay' });
  } finally { await click('stop'); await window.happyDOM.close(); }
});

test('AI context is valid JSON and every section has a short bilingual navigation label', () => {
  for (const snippet of snippets.filter(s => s.lang === 'json')) assert.doesNotThrow(() => JSON.parse(snippet.code));
  for (const section of page.sections) {
    assert.ok(section.nav?.ja.length >= 2 && section.nav.ja.length <= 8, section.id);
    assert.ok(section.nav?.en.trim().split(/\s+/).length <= 3, section.id);
  }
});

async function coreRecipe(name: string, verify: (h: {
  mock: ReturnType<typeof mockCoreDevice>; window: Window; output: () => any; csv: () => string;
  stop: () => Promise<void>;
}) => Promise<void>) {
  const snippet = scripts.find(s => s.name.startsWith(name))!;
  assert.ok(snippet, name);
  const bluetooth = new MockBluetooth(), mock = mockCoreDevice();
  bluetooth.chooserQueue.push(mock.device);
  const instances: SDK.OrpheCoreInsole<any, any>[] = [];
  class InjectedDevice extends SDK.OrpheCoreInsole<any, any> {
    constructor(options: any) {
      super({ ...options, bluetooth, storage: new MemoryStorage(), wait: async () => {} });
      instances.push(this);
    }
  }
  const window = new Window();
  window.document.body.innerHTML = '<button id="connect"></button><button id="stop"></button><pre id="output"></pre>';
  let downloaded = '';
  const click = async (id: string) => (window.document.getElementById(id) as unknown as { onclick: () => Promise<void> }).onclick();
  try {
    vm.runInNewContext(snippet.code, {
      document: window.document, window: { isSecureContext: true }, navigator: { bluetooth },
      OrpheCoreInsoleJS: { ...SDK, OrpheCoreInsole: InjectedDevice, downloadCsv: (csv: string) => { downloaded = csv; } },
    });
    await click('connect');
    await verify({ mock, window, output: () => JSON.parse(window.document.getElementById('output')!.textContent!), csv: () => downloaded, stop: () => click('stop') });
  } finally { instances.forEach(ble => ble.stop()); await window.happyDOM.close(); }
}

function accelerationPacket(serial: number, timeMs: number, magnitudeG: number) {
  // Feed the actual decoder, rather than calling a recipe's callback directly.
  const packet = new DataView(new ArrayBuffer(104));
  packet.setUint8(0, 50); packet.setUint16(1, serial);
  packet.setUint8(5, Math.floor(timeMs / 1000)); packet.setUint16(6, timeMs % 1000);
  for (let i = 0; i < 4; i++) {
    packet.setInt16(8 + 21 * i, 16384);
    packet.setInt16(26 + 21 * i, Math.round(magnitudeG / 16 * 32768));
    if (i < 3) packet.setUint8(28 + 21 * i, (i + 1) * 5);
  }
  return packet;
}

test('Jump recipe ignores standing, detects a low-G interval, and cancels across a serial gap', async () => {
  await coreRecipe('Jump proxy', async ({ mock, output }) => {
    mock.sensor.emit(accelerationPacket(0, 100, 1));
    assert.equal(output().jumps, 0);
    mock.sensor.emit(accelerationPacket(1, 120, 0));
    for (let i = 2; i <= 20; i++) mock.sensor.emit(accelerationPacket(i, 100 + i * 20, 0));
    mock.sensor.emit(accelerationPacket(21, 520, 1));
    assert.equal(output().jumps, 1);
    assert.ok(output().heightProxyM > 0.15 && output().heightProxyM < 0.25);
    mock.sensor.emit(accelerationPacket(22, 540, 0));
    mock.sensor.emit(accelerationPacket(25, 600, 1));
    assert.equal(output().jumps, 1, 'a gap must not become another jump');
  });
});

test('Smoothing recipe triggers once while high, then re-arms only after falling low', async () => {
  await coreRecipe('Smooth & trigger', async ({ mock, output }) => {
    let serial = 0;
    const feed = (g: number, n: number) => { for (let i = 0; i < n; i++) mock.sensor.emit(accelerationPacket(serial, 100 + serial++ * 20, g)); };
    feed(1, 5); assert.equal(output().triggers, 0);
    feed(2, 10); assert.equal(output().triggers, 1); assert.equal(output().active, true);
    feed(1, 10); assert.equal(output().active, false);
    feed(2, 10); assert.equal(output().triggers, 2);
  });
});

test('CSV recording exports real rows and can be parsed by the documented replay recipe', async () => {
  await coreRecipe('Record CSV', async ({ mock, csv, stop }) => {
    mock.sensor.emit(accelerationPacket(0, 100, 1));
    mock.sensor.emit(accelerationPacket(1, 120, 2));
    await stop();
    const lines = csv().split('\n');
    assert.equal(lines[0], 'timestamp_ms,x_G,y_G,z_G');
    assert.equal(lines.length, 9, 'header plus eight decoder samples');
    assert.equal(Number(lines[1]!.split(',')[3]), 1);
    assert.equal(Number(lines[8]!.split(',')[3]), 2);
    const replay = scripts.find(s => s.name.startsWith('Replay a recorded acceleration CSV'))!;
    const window = new Window();
    window.document.body.innerHTML = '<button id="connect"></button><button id="stop"></button><pre id="output"></pre>';
    try {
      const context = vm.createContext({ document: window.document, OrpheCoreInsoleJS: SDK, csv: csv() });
      vm.runInContext(replay.code, context);
      assert.equal(vm.runInContext('parseAccelerationCsv(csv).length', context), 8);
    } finally { await window.happyDOM.close(); }
  });
});

test('Pressure recipe keeps N display separate from raw-ADC CoP weighting', () => {
  const snippet = scripts.find(s => s.name.startsWith('Pressure map & CoP'))!;
  assert.ok(snippet);
  const window = new Window();
  window.document.body.innerHTML = '<button id="connect"></button><button id="stop"></button><pre id="output"></pre>';
  const bluetooth = new MockBluetooth();
  const ble = new SDK.OrpheCoreInsole({ profile: SDK.insoleProfile(), bluetooth, storage: new MemoryStorage() });
  ble.profile.hardware_revision = 'INSL1.0';
  ble.profile.sensor_layout = SDK.OrpheInsoleUtils.SENSOR_LAYOUT_INSL1_0;
  // The canvas is a view only; keep the SDK parser and all numeric calculations real.
  const original = window.document.createElement.bind(window.document);
  window.document.createElement = ((name: string) => {
    const element = original(name);
    if (name === 'canvas') Object.defineProperty(element, 'getContext', { value: () => ({ fillRect() {}, beginPath() {}, arc() {}, fill() {} }) });
    return element;
  }) as typeof window.document.createElement;
  try {
    class ExistingDevice { constructor() { return ble; } }
    vm.runInNewContext(snippet.code, { document: window.document, OrpheCoreInsoleJS: { ...SDK, OrpheCoreInsole: ExistingDevice } });
    const raw = [6000, 4000, 2000, 1000, 500, 300];
    const packet = SDK.encodeInsoleSensorValues({ header: 56, serial: 1, time: new Date(), frames: [{ press: raw }, { press: raw }] });
    ble.emitter.emit('SENSOR_VALUES', ble.profile.parse('SENSOR_VALUES', packet)!);
    const actual = JSON.parse(window.document.getElementById('output')!.textContent!);
    const expected = SDK.OrpheInsoleUtils.computeCoP(raw, ble.profile.sensor_layout);
    assert.deepEqual(actual.rawCop, { x: expected.x, y: expected.y });
    assert.ok(actual.zones[0].loadN > 65535, 'fixture exposes the accidental N-to-ADC-validator regression');
    assert.match(actual.zones[0].zone, /Toe/);
  } finally { ble.stop(); void window.happyDOM.close(); }
});
