import { createServer } from "node:http";
import chalk from "chalk";
import ZevPay from "@zevpay/node";
import { getWebhookSecret } from "../lib/config.js";
import { formatDate } from "../lib/output.js";

export async function listenCommand(options: {
  port?: string;
  forward?: string;
}): Promise<void> {
  const port = parseInt(options.port || "4242", 10);
  const forwardUrl = options.forward;
  const webhookSecret = getWebhookSecret();

  if (!webhookSecret) {
    console.error(
      chalk.red("No webhook secret configured. Run:"),
      chalk.bold("zevpay webhook-secret <secret>"),
    );
    console.error(
      chalk.dim("Or set the ZEVPAY_WEBHOOK_SECRET environment variable."),
    );
    process.exit(1);
  }

  console.log();
  console.log(chalk.bold("ZevPay Webhook Listener"));
  console.log();
  console.log(`  ${chalk.dim("Endpoint")}  http://localhost:${port}/`);
  if (forwardUrl) {
    console.log(`  ${chalk.dim("Forward")}   ${forwardUrl}`);
  }
  console.log(
    `  ${chalk.dim("Status")}    ${chalk.green("Ready — waiting for events")}`,
  );
  console.log();
  console.log(chalk.dim("  Add this URL to your ZevPay Dashboard webhook settings."));
  console.log(chalk.dim("  Press Ctrl+C to stop.\n"));

  const server = createServer(async (req, res) => {
    if (req.method !== "POST") {
      res.writeHead(405);
      res.end("Method not allowed");
      return;
    }

    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", async () => {
      const body = Buffer.concat(chunks).toString();
      const signature =
        (req.headers["x-zevpay-signature"] as string) || "";
      const timestamp = formatDate(new Date().toISOString());

      // Verify signature
      let verified = false;
      try {
        verified = ZevPay.webhooks.verify(body, signature, webhookSecret);
      } catch {
        verified = false;
      }

      // Parse payload
      let event: Record<string, unknown> = {};
      try {
        event = JSON.parse(body);
      } catch {
        console.log(
          `  ${chalk.red("x")} ${chalk.dim(timestamp)} ${chalk.red("Invalid JSON payload")}`,
        );
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }

      const eventType = String(event.event || "unknown");
      const sigStatus = verified
        ? chalk.green("[sig verified]")
        : chalk.red("[sig invalid]");

      console.log(
        `  ${verified ? chalk.green("->") : chalk.red("->")} ${chalk.dim(timestamp)} ${chalk.bold(eventType)} ${sigStatus}`,
      );

      // Print summary data
      const data = event.data as Record<string, unknown> | undefined;
      if (data) {
        const ref = data.reference || data.publicId || data.id;
        const amount = data.amount;
        const status = data.status;
        const parts: string[] = [];
        if (ref) parts.push(`ref=${ref}`);
        if (amount) parts.push(`amount=${amount}`);
        if (status) parts.push(`status=${status}`);
        if (parts.length > 0) {
          console.log(`     ${chalk.dim(parts.join("  "))}`);
        }
      }

      // Forward to local server if configured
      if (forwardUrl) {
        try {
          const fwdRes = await fetch(forwardUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-zevpay-signature": signature,
            },
            body,
          });
          console.log(
            `     ${chalk.dim("forwarded")} -> ${fwdRes.status} ${fwdRes.ok ? chalk.green("OK") : chalk.red("FAILED")}`,
          );
        } catch (err) {
          console.log(
            `     ${chalk.dim("forwarded")} -> ${chalk.red("connection failed")}`,
          );
        }
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ received: true }));
    });
  });

  server.listen(port, () => {});

  // Graceful shutdown
  process.on("SIGINT", () => {
    console.log(chalk.dim("\n  Shutting down..."));
    server.close();
    process.exit(0);
  });
}
