/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { createRuntimeUpdateDiagnostics as createSharedDiagnostics } from "../../shared/foundation/diagnostics/background.js";
export const RUNTIME_UPDATE_DIAGNOSTICS_KEY = "untrap_runtime_update_diagnostics";
export function createRuntimeUpdateDiagnostics(options) {
  return createSharedDiagnostics({ ...options, diagnosticsKey: RUNTIME_UPDATE_DIAGNOSTICS_KEY });
}
