import { TelemetryLog } from './types';

type TelemetryListener = (logs: TelemetryLog[]) => void;

class TelemetryHub {
  private logs: TelemetryLog[] = [];
  private listeners: Set<TelemetryListener> = new Set();

  public log(entry: Omit<TelemetryLog, 'id' | 'timestamp'>) {
    const newLog: TelemetryLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      ...entry,
    };

    this.logs = [newLog, ...this.logs.slice(0, 99)]; // Keep latest 100 logs
    this.notify();
    console.log(`[Telemetry] [${newLog.mfeDomain}] (${newLog.type}): ${newLog.message}`);
  }

  public captureError(error: any, fallbackDomain?: 'main-shell' | 'subapp-products' | 'subapp-cart' | 'subapp-auth') {
    let domain: 'main-shell' | 'subapp-products' | 'subapp-cart' | 'subapp-auth' = fallbackDomain || 'main-shell';

    const errorStr = error?.stack || error?.message || String(error);

    if (errorStr.includes(':4001') || errorStr.includes('products')) {
      domain = 'subapp-products';
    } else if (errorStr.includes(':4002') || errorStr.includes('cart')) {
      domain = 'subapp-cart';
    } else if (errorStr.includes(':4003') || errorStr.includes('auth')) {
      domain = 'subapp-auth';
    }

    this.log({
      type: 'error',
      mfeDomain: domain,
      message: error?.message || String(error),
      details: error?.stack || error,
    });
  }

  public subscribe(listener: TelemetryListener): () => void {
    this.listeners.add(listener);
    listener(this.logs);
    return () => this.listeners.delete(listener);
  }

  public getLogs(): TelemetryLog[] {
    return [...this.logs];
  }

  public clear() {
    this.logs = [];
    this.notify();
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.logs));
  }
}

export const telemetry = new TelemetryHub();
