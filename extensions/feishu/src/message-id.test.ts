import { describe, expect, it, vi } from "vitest";
import { assertFeishuMessageId, resolveCardOriginalMessageId } from "./message-id.js";
import { addReactionFeishu } from "./reactions.js";
import { getMessageFeishu, sendReplyOrFallbackDirect, editMessageFeishu } from "./send.js";
import { addTypingIndicator } from "./typing.js";

describe("Feishu card event identity boundary", () => {
  it.each(["card-action-c-temporary", "card-action-token", " card-action-token "])(
    "rejects local ID %s before any network operation",
    async (messageId) => {
      expect(() => assertFeishuMessageId(messageId)).toThrow("event IDs");
      await expect(getMessageFeishu({ cfg: {}, messageId })).rejects.toThrow("event IDs");
      await expect(editMessageFeishu({ cfg: {}, messageId, text: "x" })).rejects.toThrow(
        "event IDs",
      );
      await expect(addReactionFeishu({ cfg: {}, messageId, emojiType: "Typing" })).rejects.toThrow(
        "event IDs",
      );
      await expect(addTypingIndicator({ cfg: {}, messageId })).rejects.toThrow("event IDs");
      const reply = vi.fn();
      await expect(
        sendReplyOrFallbackDirect(
          { im: { message: { reply, create: vi.fn() } } },
          {
            replyToMessageId: messageId,
            content: "x",
            msgType: "text",
            directParams: {
              receiveId: "oc_test",
              receiveIdType: "chat_id",
              content: "x",
              msgType: "text",
            },
            directErrorPrefix: "send",
            replyErrorPrefix: "reply",
          },
        ),
      ).rejects.toThrow("event IDs");
      expect(reply).not.toHaveBeenCalled();
    },
  );
  it("selects only real original IDs, including the top-level fallback", () => {
    expect(resolveCardOriginalMessageId("card-action-c-x", " om_original ")).toBe("om_original");
    expect(resolveCardOriginalMessageId("card-action-token", "not-an-id")).toBeUndefined();
    expect(resolveCardOriginalMessageId("om_context", "om_top")).toBe("om_context");
  });
});
