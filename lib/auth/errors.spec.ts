import { describe, expect, it } from "vitest";
import { authErrorMessage, GENERIC_AUTH_ERROR } from "./errors";

describe("authErrorMessage", () => {
  it.each([
    "invalid_credentials",
    "email_not_confirmed",
    "over_email_send_rate_limit",
    "over_request_rate_limit",
    "weak_password",
    "email_address_invalid",
  ])("has Spanish copy for %s", (code) => {
    const message = authErrorMessage(code);
    expect(message).not.toBe(GENERIC_AUTH_ERROR);
    expect(message).toMatch(/[a-z]/);
  });

  it.each(["unknown_code", "constructor", "", undefined])(
    "falls back for %s",
    (code) => {
      expect(authErrorMessage(code)).toBe(GENERIC_AUTH_ERROR);
    },
  );
});
