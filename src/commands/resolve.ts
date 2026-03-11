import ora from "ora";
import chalk from "chalk";
import { createClient } from "../lib/client.js";
import { printJson, printKeyValue, handleError } from "../lib/output.js";

export async function resolveCommand(
  accountNumber: string,
  bankCode: string,
  options: { json?: boolean },
): Promise<void> {
  const spinner = ora("Resolving account...").start();

  try {
    const client = createClient();
    const result = await client.transfers.resolveAccount({
      accountNumber,
      bankCode,
    });

    spinner.stop();

    if (options.json) {
      printJson(result);
      return;
    }

    console.log();
    console.log(chalk.bold("Account Details"));
    console.log();

    const data = result as Record<string, unknown>;
    printKeyValue([
      ["Account Name", String(data.accountName || data.account_name || "—")],
      ["Account Number", accountNumber],
      ["Bank Code", bankCode],
    ]);
    console.log();
  } catch (err) {
    spinner.stop();
    handleError(err);
  }
}
