// asyar-launcher/src/lib/ipc/onboardingCommands.ts
// Tauri command wrappers, re-exported through ./commands (the barrel).
import { invokeSafe } from './invokeSafe';

export async function resetExtensionOnboarding(extensionId: string): Promise<void> {
  await invokeSafe('reset_extension_onboarding', { extensionId });
}

/** Whether the given extension has completed its onboarding flow. Used by
 *  the launcher's frontend interception for Tier 2 view-mode commands
 *  (which bypass the Rust dispatch path and therefore Plan B's Rust
 *  interception). */
export function isExtensionOnboarded(extensionId: string): Promise<boolean> {
  return invokeSafe<boolean>('is_extension_onboarded', { extensionId });
}
