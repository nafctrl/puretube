/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

(function installSummaryRequestMessages(root) {
  root.UnTrapShared ??= {};
  if (root.UnTrapShared.summaryRequestMessages) return;

  root.UnTrapShared.summaryRequestMessages = Object.freeze({
    action: "untrapSummaryRequestV2",
    command: "request",
    execution: Object.freeze({ version: 1, open: "openExecution", step: "stepExecution" }),
    operations: Object.freeze({
      insight: "insight",
      timestamp: "timestamp",
      comments: "comments",
      translate: "translate",
      limits: "limits",
    }),
  });
})(globalThis);
