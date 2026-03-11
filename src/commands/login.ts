import chalk from "chalk";
import {
  setSecretKey,
  setWebhookSecret,
  getConfigPath,
  clearConfig,
} from "../lib/config.js";

export function loginCommand(secretKey: string): void {
  if (!secretKey.startsWith("sk_")) {
    console.error(
      chalk.red(
        "Invalid key format. Use a secret key (sk_live_* or sk_test_*).",
      ),
    );
    console.error(
      chalk.dim("Public keys (pk_*) cannot be used with the CLI."),
    );
    process.exit(1);
  }

  setSecretKey(secretKey);

  const mode = secretKey.startsWith("sk_test_") ? "test" : "live";
  console.log(chalk.green(`Authenticated successfully (${mode} mode).`));
  console.log(chalk.dim(`Config saved to: ${getConfigPath()}`));
}

export function logoutCommand(): void {
  clearConfig();
  console.log(chalk.green("Logged out. API keys removed."));
}

export function webhookSecretCommand(secret: string): void {
  setWebhookSecret(secret);
  console.log(chalk.green("Webhook secret saved."));
}
