/**
 * toolkit のスロット間で同じ Bluetooth デバイスを二重に割り当てないためのガード。
 */
import type { BleDevice } from '../ble/web-bluetooth.ts';
import { site } from './site/index.ts';

/** transport.device を持つもの（OrpheCoreInsole） */
interface SlotDevice {
  readonly id: number;
  readonly transport: { readonly device: BleDevice | null };
}

/**
 * 別スロットが同じデバイスを使っていれば拒否する DeviceGuard を作る。
 * @param slots スロットの一覧（遅延参照。生成中の配列も扱えるよう関数で渡す）
 * @param id このスロットの番号
 * @param label エラーメッセージに使うデバイス名
 * @param enabled false を返す間は拒否しない
 */
export function duplicateDeviceGuard(
  slots: () => ReadonlyArray<SlotDevice | undefined>,
  id: number,
  label: string,
  enabled: () => boolean = () => true,
): (device: BleDevice) => string | null {
  return (device) => {
    if (!enabled()) return null;
    for (const slot of slots()) {
      if (!slot || slot.id === id) continue;
      const assigned = slot.transport.device;
      if (!assigned) continue;
      if (assigned === device || (assigned.id && device.id && assigned.id === device.id)) {
        return `Bluetooth device "${device.name || device.id || 'unknown'}" is already assigned to ${label} ${String(slot.id + 1).padStart(2, '0')}. Select a different device.`;
      }
    }
    return null;
  };
}

/** Site hooks are observational: never let telemetry change a device operation. */
export function toolkitSiteCall(action: () => unknown): void {
  try {
    const result = action();
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      void Promise.resolve(result).catch(() => {});
    }
  } catch { /* Optional site features must not interrupt a connection. */ }
}

interface ChooserProfile {
  requestDeviceOptions(): unknown;
}

/** Observe only the chooser belonging to this user action, not reconnect/notify loops. */
export function toolkitSiteConnection(target: {
  profile: ChooserProfile;
  onEvent(name: 'onScan', listener: () => void): () => void;
}): (error?: unknown, connected?: boolean) => void {
  const profile = target.profile;
  let selected = false;
  let offSelected: (() => void) | undefined;
  let attempted = false;
  let original: ChooserProfile['requestDeviceOptions'] | undefined;
  let wrapped: ChooserProfile['requestDeviceOptions'] | undefined;
  let own = false;
  let finished = false;
  toolkitSiteCall(() => {
    if (!site.enabled) return;
    // onScan confirms selection; later GATT NotFoundError is a failure, not a cancelled chooser.
    offSelected = target.onEvent('onScan', () => { selected = true; });
    original = profile.requestDeviceOptions;
    own = Object.prototype.hasOwnProperty.call(profile, 'requestDeviceOptions');
    wrapped = function (this: ChooserProfile) {
      const options = original!.call(this);
      selected = false;
      if (!attempted) {
        attempted = true;
        toolkitSiteCall(() => site.ble('attempt'));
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
        if (own) profile.requestDeviceOptions = original!;
        else delete (profile as Partial<ChooserProfile>).requestDeviceOptions;
      }
    });
    toolkitSiteCall(() => {
      const failure = error as { name?: string; code?: string } | undefined;
      if (failure?.code === 'NO_BLUETOOTH') { site.ble('unsupported'); return; }
      if (!attempted) return;
      if (!error && connected) { site.ble('ok'); return; }
      if (failure?.name === 'NotFoundError' && !selected) { site.ble('cancel'); return; }
      // Never pass messages, stack traces, device names or arbitrary error names.
      const names = ['AbortError', 'SecurityError', 'NotSupportedError', 'NetworkError', 'InvalidStateError', 'NotAllowedError', 'TypeError', 'UnknownError', 'OperationError', 'TimeoutError', 'NotFoundError'];
      const name = names.includes(failure?.name || '') ? failure!.name! : 'Error';
      site.ble('fail', { error: name });
    });
  };
}

const siteDisconnects = new WeakSet<object>();

/** No diagnostic listener is added on a developer's site while features are disabled. */
export function toolkitSiteWatchDisconnect(target: { onEvent(name: 'onDisconnect', listener: () => void): () => void }): void {
  toolkitSiteCall(() => {
    if (!site.enabled || siteDisconnects.has(target)) return;
    target.onEvent('onDisconnect', () => toolkitSiteCall(() => {
      site.ble('disconnect');
    }));
    siteDisconnects.add(target);
  });
}
