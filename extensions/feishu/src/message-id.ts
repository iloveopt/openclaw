/** Local callback/dedupe IDs are never provider message IDs. */
export function assertFeishuMessageId(messageId: string): void {
  if (messageId.trim().startsWith("card-action-")) {
    throw new Error(
      "Card action event IDs cannot be used with Feishu message APIs; use the original om_* ID.",
    );
  }
}

export function resolveCardOriginalMessageId(
  ...candidates: Array<string | undefined>
): string | undefined {
  return candidates
    .map((value) => value?.trim())
    .find((value) => value && /^om_[A-Za-z0-9_]+$/.test(value));
}
