import { randomBytes } from "node:crypto";
import { createHmac } from "node:crypto";
import chalk from "chalk";
import { getWebhookSecret } from "../lib/config.js";

const SAMPLE_EVENTS: Record<string, () => Record<string, unknown>> = {
  "charge.success": () => ({
    event: "charge.success",
    data: {
      sessionId: `ses_${randomBytes(8).toString("hex")}`,
      reference: `TEST-${randomBytes(4).toString("hex").toUpperCase()}`,
      amount: 500000,
      currency: "NGN",
      status: "completed",
      email: "test@example.com",
      paymentMethod: "bank_transfer",
      paidAt: new Date().toISOString(),
    },
  }),
  "transfer.success": () => ({
    event: "transfer.success",
    data: {
      reference: `TRF-${randomBytes(4).toString("hex").toUpperCase()}`,
      type: "bank_transfer",
      amount: 100000,
      currency: "NGN",
      status: "completed",
      recipient: { name: "John Doe", bank: "Access Bank", accountNumber: "0123456789" },
      completedAt: new Date().toISOString(),
    },
  }),
  "transfer.failed": () => ({
    event: "transfer.failed",
    data: {
      reference: `TRF-${randomBytes(4).toString("hex").toUpperCase()}`,
      type: "bank_transfer",
      amount: 100000,
      currency: "NGN",
      status: "failed",
      failureReason: "Insufficient funds",
    },
  }),
  "transfer.reversed": () => ({
    event: "transfer.reversed",
    data: {
      reference: `TRF-${randomBytes(4).toString("hex").toUpperCase()}`,
      type: "bank_transfer",
      amount: 100000,
      currency: "NGN",
      status: "reversed",
      reversedAt: new Date().toISOString(),
    },
  }),
  "invoice.created": () => ({
    event: "invoice.created",
    data: {
      publicId: `inv_${randomBytes(8).toString("hex")}`,
      invoiceNumber: "INV-001",
      status: "draft",
      total: 5000000,
      currency: "NGN",
      customerName: "Jane Doe",
      customerEmail: "jane@example.com",
    },
  }),
  "invoice.paid": () => ({
    event: "invoice.paid",
    data: {
      publicId: `inv_${randomBytes(8).toString("hex")}`,
      invoiceNumber: "INV-001",
      status: "paid",
      total: 5000000,
      amountPaid: 5000000,
      currency: "NGN",
      customerName: "Jane Doe",
      paidAt: new Date().toISOString(),
    },
  }),
};

export async function triggerCommand(
  eventType: string,
  options: { url?: string },
): Promise<void> {
  const webhookSecret = getWebhookSecret();

  if (!webhookSecret) {
    console.error(
      chalk.red("No webhook secret configured. Run:"),
      chalk.bold("zevpay webhook-secret <secret>"),
    );
    process.exit(1);
  }

  const builder = SAMPLE_EVENTS[eventType];
  if (!builder) {
    console.error(chalk.red(`Unknown event type: ${eventType}`));
    console.log();
    console.log(chalk.bold("Available events:"));
    for (const name of Object.keys(SAMPLE_EVENTS)) {
      console.log(`  ${chalk.dim("-")} ${name}`);
    }
    process.exit(1);
  }

  const url = options.url || "http://localhost:4242";
  const payload = JSON.stringify(builder());
  const signature = createHmac("sha256", webhookSecret)
    .update(payload)
    .digest("hex");

  console.log();
  console.log(
    `  Triggering ${chalk.bold(eventType)} -> ${chalk.dim(url)}`,
  );

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-zevpay-signature": signature,
      },
      body: payload,
    });

    if (res.ok) {
      console.log(`  ${chalk.green("Delivered")} (${res.status})`);
    } else {
      console.log(
        `  ${chalk.red("Failed")} (${res.status}: ${await res.text()})`,
      );
    }
  } catch (err) {
    console.error(
      chalk.red(`  Could not reach ${url}.`),
    );
    console.error(chalk.dim("  Make sure your server is running."));
    process.exit(1);
  }

  console.log();
}
