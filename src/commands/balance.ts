import ora from "ora";
import chalk from "chalk";
import { createClient, getKeyMode } from "../lib/client.js";
import { formatAmount, printJson, handleError } from "../lib/output.js";

export async function balanceCommand(options: {
  json?: boolean;
}): Promise<void> {
  const spinner = ora("Fetching balance...").start();

  try {
    const client = createClient();
    const result = await client.transfers.getBalance();

    spinner.stop();

    if (options.json) {
      printJson(result);
      return;
    }

    const data = result as Record<string, unknown>;
    const balance = Number(data.balance || data.availableBalance || 0);
    const currency = String(data.currency || "NGN");

    console.log();
    console.log(
      chalk.bold("Wallet Balance"),
      chalk.dim(`(${getKeyMode()} mode)`),
    );
    console.log();
    console.log(`  ${chalk.bold.green(formatAmount(balance))} ${currency}`);
    console.log();
  } catch (err) {
    spinner.stop();
    handleError(err);
  }
}
