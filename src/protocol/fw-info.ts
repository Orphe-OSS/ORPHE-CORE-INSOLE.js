/**
 * GET_FW_NAME characteristic のデコードと、リリース日による機能判定。
 *
 * ペイロードは固定長で、前半がビルド識別子の ASCII、後半がバージョンと
 * ビルド日付の数値。全体をテキストとしてデコードすると後半が化けるため、
 * 前半と後半を分けて読む。
 */

/** GET_FW_NAME のペイロード長 [byte] */
export const FW_NAME_BYTE_LENGTH = 23;

const BUILD_ID_LENGTH = 15;

/** デコード済みのファームウェア情報。 */
export interface FirmwareInfo {
  /** ビルド識別子（機種・用途を表す文字列部分） */
  buildId: string;
  /** メインバージョン */
  major: number;
  /** サブバージョン */
  minor: number;
  /** パッチ番号 */
  patch: number;
  /** リリース日（ローカルタイムの 00:00） */
  releasedAt: Date;
  /**
   * リリース日を `YYYYMMDD` の整数にしたもの（例 `20260905`）。
   * 大小比較がそのまま日付の前後になるので、機能判定にはこれを使う。
   */
  releaseDate: number;
  /** 表示・ログ用のビルド名 */
  name: string;
  /** read した生ペイロード */
  raw: DataView;
}

/** ASCII 部を読む。非印字文字は終端として扱う */
function readBuildId(dv: DataView): string {
  let out = '';
  for (let i = 0; i < BUILD_ID_LENGTH; i++) {
    const code = dv.getUint8(i);
    if (code < 0x20 || code > 0x7e) break;
    out += String.fromCharCode(code);
  }
  return out;
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, '0');
}

/**
 * GET_FW_NAME の read ペイロードをデコードする。
 * 長さ不足や日付が不正な値（未書込・別フォーマット）の場合は null。
 */
export function decodeFirmwareInfo(data: DataView): FirmwareInfo | null {
  if (!data || data.byteLength < FW_NAME_BYTE_LENGTH) return null;

  const year = data.getUint16(18);
  const month = data.getUint8(20);
  const day = data.getUint8(21);
  if (year < 2000 || year > 2199) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;

  const buildId = readBuildId(data);
  const major = data.getUint8(15);
  const minor = data.getUint16(16);
  const patch = data.getUint8(22);
  const yyyymmdd = `${year}${pad(month, 2)}${pad(day, 2)}`;

  return {
    buildId,
    major,
    minor,
    patch,
    releasedAt: new Date(year, month - 1, day),
    releaseDate: Number(yyyymmdd),
    name: `${buildId}-${major}-${pad(minor, 4)}-${yyyymmdd}-${pad(patch, 2)}`,
    raw: data,
  };
}

/** リリース日（`YYYYMMDD`）を取り出す。FW 情報が未取得なら null。 */
export function firmwareReleaseDate(firmware: FirmwareInfo | null | undefined): number | null {
  return firmware ? firmware.releaseDate : null;
}

/**
 * INSOLE のハードウェア版（圧力センサーの配置）。
 * - `INSL1.0`: 旧配置（④ 中足部中央・⑤ 中足部外側）
 * - `INSL1.1`: 新配置（④ 小趾球・⑤ 外側土踏まず）
 */
export type InsoleHardwareRevision = 'INSL1.0' | 'INSL1.1';

/** INSOLE の FW を表す buildId の目印 */
const INSOLE_BUILD_ID_MARKER = 'INSL';

/** INSL1.1 とみなす最初の FW バージョン（major が同じで minor がこれ以上なら INSL1.1。`INSL-1-0001` 以降） */
export const INSL1_1_FIRMWARE_VERSION = Object.freeze({ major: 1, minor: 1 });

/**
 * バージョンだけでは INSL1.0 に見えるが、INSL1.1 として扱う FW。
 * `O-L4R5-35xx-BC-INSL-1-0000-20260622-01`
 */
export const INSL1_1_FIRMWARE_EXCEPTIONS: readonly Readonly<{ major: number; minor: number; releaseDate: number; patch: number }>[] =
  Object.freeze([Object.freeze({ major: 1, minor: 0, releaseDate: 20260622, patch: 1 })]);

/**
 * FW 情報から INSOLE のハードウェア版（圧力センサーの配置）を判定する。
 * `INSL-1-0001` 以降（major 1・minor 1 以上）と例外の 1 件（`INSL-1-0000-20260622-01`）が INSL1.1、
 * それ以外と FW 不明は INSL1.0。
 */
export function insoleHardwareRevision(firmware: FirmwareInfo | null | undefined): InsoleHardwareRevision {
  if (!firmware || !firmware.buildId.replace(/-/g, '').includes(INSOLE_BUILD_ID_MARKER)) return 'INSL1.0';
  const { major, minor, releaseDate, patch } = firmware;
  if (major === INSL1_1_FIRMWARE_VERSION.major && minor >= INSL1_1_FIRMWARE_VERSION.minor) return 'INSL1.1';
  const isException = INSL1_1_FIRMWARE_EXCEPTIONS.some((e) =>
    e.major === major && e.minor === minor && e.releaseDate === releaseDate && e.patch === patch);
  return isException ? 'INSL1.1' : 'INSL1.0';
}

/**
 * FW 名（`<buildId>-<major>-<minor>-<YYYYMMDD>-<patch>`）から GET_FW_NAME のペイロードを作る。
 * buildId 部のハイフンは除く（`O-L4R5-35xx-BC-INSL-1-0001-20261005-01` と
 * `OL4R535xxBCINSL-1-0001-20261005-01` は同じ）。シミュレータとテストで使う。
 *
 * @throws {RangeError} 形式が違う・buildId が 15 文字を超える・日付が不正な場合
 */
export function encodeFirmwareName(name: string): DataView {
  const parts = name.trim().split('-');
  if (parts.length < 5) throw new RangeError(`Invalid firmware name: ${name}`);
  const [majorText, minorText, dateText, patchText] = parts.slice(-4) as [string, string, string, string];
  const buildId = parts.slice(0, -4).join('');
  const major = Number(majorText);
  const minor = Number(minorText);
  const patch = Number(patchText);
  const dateMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(dateText);
  const isByte = (value: number) => Number.isInteger(value) && value >= 0 && value <= 0xff;
  if (!buildId || buildId.length > BUILD_ID_LENGTH || !/^[\x20-\x7e]+$/.test(buildId)
    || !isByte(major) || !isByte(patch) || !Number.isInteger(minor) || minor < 0 || minor > 0xffff
    || !/^\d+$/.test(majorText) || !/^\d+$/.test(minorText) || !/^\d+$/.test(patchText) || !dateMatch) {
    throw new RangeError(`Invalid firmware name: ${name}`);
  }
  const dv = new DataView(new ArrayBuffer(FW_NAME_BYTE_LENGTH));
  for (let i = 0; i < buildId.length; i++) dv.setUint8(i, buildId.charCodeAt(i));
  dv.setUint8(15, major);
  dv.setUint16(16, minor);
  dv.setUint16(18, Number(dateMatch[1]));
  dv.setUint8(20, Number(dateMatch[2]));
  dv.setUint8(21, Number(dateMatch[3]));
  dv.setUint8(22, patch);
  if (!decodeFirmwareInfo(dv)) throw new RangeError(`Invalid firmware name (date): ${name}`);
  return dv;
}
