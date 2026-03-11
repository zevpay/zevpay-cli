import ZevPay from "@zevpay/node";
import chalk from "chalk";
import { getSecretKey } from "./config.js";

export function createClient(): ZevPay {
  const key = getSecretKey();

  if (!key) {
    console.error(
      chalk.red("No API key configured. Run:"),
      chalk.bold("zevpay login <secret_key>"),
    );
    console.error(
      chalk.dim("Or set the ZEVPAY_SECRET_KEY environment variable."),
    );
    process.exit(1);
  }

  return new ZevPay(key);
}

export function getKeyMode(): string {
  const key = getSecretKey();
  if (key.startsWith("sk_test_")) return "test";
  if (key.startsWith("sk_live_")) return "live";
  return "unknown";
}
