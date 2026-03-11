import ora from "ora";
import chalk from "chalk";
import { createClient } from "../lib/client.js";
import { printJson, handleError } from "../lib/output.js";

export async function banksCommand(options: {
  json?: boolean;
  search?: string;
}): Promise<void> {
  const spinner = ora("Fetching banks...").start();

  try {
    const client = createClient();
    let banks = await client.transfers.listBanks();

    spinner.stop();

    if (options.search) {
      const term = options.search.toLowerCase();
      banks = banks.filter(
        (b: Record<string, unknown>) =>
          String(b.name || "")
            .toLowerCase()
            .includes(term) ||
          String(b.code || "")
            .includes(term),
      );
    }

    if (options.json) {
      printJson(banks);
      return;
    }

    if (banks.length === 0) {
      console.log(chalk.yellow("No banks found."));
      return;
    }

    console.log();
    console.log(
      chalk.bold(`Banks (${banks.length})`),
    );
    console.log();

    for (const bank of banks as Array<Record<string, unknown>>) {
      console.log(
        `  ${chalk.dim(String(bank.code || "").padEnd(6))} ${bank.name}`,
      );
    }
    console.log();
  } catch (err) {
    spinner.stop();
    handleError(err);
  }
}
