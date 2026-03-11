import Conf from "conf";

const config = new Conf({
  projectName: "zevpay-cli",
  schema: {
    secretKey: { type: "string", default: "" },
    webhookSecret: { type: "string", default: "" },
  },
});

export function getSecretKey(): string {
  // Priority: env var > stored config
  return process.env.ZEVPAY_SECRET_KEY || (config.get("secretKey") as string);
}

export function setSecretKey(key: string): void {
  config.set("secretKey", key);
}

export function getWebhookSecret(): string {
  return (
    process.env.ZEVPAY_WEBHOOK_SECRET ||
    (config.get("webhookSecret") as string)
  );
}

export function setWebhookSecret(secret: string): void {
  config.set("webhookSecret", secret);
}

export function clearConfig(): void {
  config.clear();
}

export function getConfigPath(): string {
  return config.path;
}
