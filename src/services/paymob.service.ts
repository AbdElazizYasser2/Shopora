import crypto from "crypto";
import ApiError from "../utils/ApiError.ts";
import logger from "../utils/logger.ts";

const BASE = "https://accept.paymob.com";

export const createIntention = async (body: Record<string, unknown>) => {
  const res = await fetch(`${BASE}/v1/intention/`, {
    method: "POST",
    headers: {
      Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    logger.error(
      { status: res.status, body: await res.text() },
      "Paymob error",
    );
    throw new ApiError("payment:gateway_error", 502);
  }

  const { client_secret } = (await res.json()) as { client_secret: string };
  return `${BASE}/unifiedcheckout/?publicKey=${process.env.PAYMOB_PUBLIC_KEY}&clientSecret=${client_secret}`;
};

const HMAC_FIELDS = [
  "amount_cents",
  "created_at",
  "currency",
  "error_occured",
  "has_parent_transaction",
  "id",
  "integration_id",
  "is_3d_secure",
  "is_auth",
  "is_capture",
  "is_refunded",
  "is_standalone_payment",
  "is_voided",
  "order.id",
  "owner",
  "pending",
  "source_data.pan",
  "source_data.sub_type",
  "source_data.type",
  "success",
];

export const isValidHmac = (obj: any, received: string) => {
  const data = HMAC_FIELDS.map((path) =>
    String(path.split(".").reduce((v, k) => v?.[k], obj)),
  ).join("");
  const expected = crypto
    .createHmac("sha512", process.env.PAYMOB_HMAC_SECRET as string)
    .update(data)
    .digest("hex");

  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected))
  );
};
