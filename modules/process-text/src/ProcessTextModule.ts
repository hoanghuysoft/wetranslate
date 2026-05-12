import { requireNativeModule } from 'expo';

export interface ProcessTextEvent {
  text: string;
}

// The native module (Android only)
const ProcessTextModule = requireNativeModule('ProcessText');

/**
 * Get the initial text that was passed via PROCESS_TEXT intent.
 * Returns null if the app was not launched via text selection.
 */
export async function getInitialText(): Promise<string | null> {
  try {
    return await ProcessTextModule.getInitialText();
  } catch {
    return null;
  }
}

/**
 * Finish the current activity (close the app when launched as PROCESS_TEXT handler).
 */
export function finishActivity(): void {
  try {
    ProcessTextModule.finishActivity();
  } catch {
    // Ignore errors on non-Android platforms
  }
}

/**
 * Add a listener for incoming PROCESS_TEXT events.
 */
export function addProcessTextListener(
  callback: (event: ProcessTextEvent) => void,
): { remove: () => void } {
  const subscription = ProcessTextModule.addListener('onProcessText', callback);
  return subscription;
}

export default ProcessTextModule;
