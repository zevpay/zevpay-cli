import ora from "ora";
import chalk from "chalk";
import { createClient } from "../lib/client.js";
import {
  formatAmount,
  formatStatus,
  formatDate,
  printKeyValue,
  printJson,
  handleError,
} from "../lib/output.js";

export async function verifyCommand(
  sessionId: string,
  options: { json?: boolean },
): Promise<void> {
  const spinner = ora("Verifying session...").start();

  try {
    const client = createClient();
    const result = await client.checkout.verify(sessionId);

    spinner.stop();

    if (options.json) {
      printJson(result);
      return;
    }

    console.log();
    console.log(chalk.bold("Checkout Session"));
    console.log();
    printKeyValue([
      ["Session ID", result.sessionId],
      ["Reference", result.reference],
      ["Status", formatStatus(result.status)],
      ["Amount", formatAmount(result.amount)],
      ["Currency", result.currency],
      ["Email", result.customerEmail],
      ["Payment Method", result.paymentMethod ?? "—"],
      ["Paid At", result.paidAt ? formatDate(result.paidAt) : "—"],
    ]);
    console.log();
  } catch (err) {
    spinner.stop();
    handleError(err);
  }
}
