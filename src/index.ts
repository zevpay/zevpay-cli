import { Command } from "commander";
import { loginCommand, logoutCommand, webhookSecretCommand } from "./commands/login.js";
import { verifyCommand } from "./commands/verify.js";
import { banksCommand } from "./commands/banks.js";
import { resolveCommand } from "./commands/resolve.js";
import { balanceCommand } from "./commands/balance.js";
import { listenCommand } from "./commands/listen.js";
import { triggerCommand } from "./commands/trigger.js";

const program = new Command();

program
  .name("zevpay")
  .description("ZevPay Checkout CLI — manage payments, test webhooks, and verify transactions")
  .version("0.1.0");

// Authentication
program
  .command("login <secret_key>")
  .description("Authenticate with your ZevPay secret key")
  .action(loginCommand);

program
  .command("logout")
  .description("Remove stored API keys")
  .action(logoutCommand);

program
  .command("webhook-secret <secret>")
  .description("Save your webhook signing secret")
  .action(webhookSecretCommand);

// Payment verification
program
  .command("verify <session_id>")
  .description("Verify a checkout session")
  .option("--json", "Output raw JSON")
  .action(verifyCommand);

// Transfers
program
  .command("banks")
  .description("List supported banks")
  .option("--json", "Output raw JSON")
  .option("-s, --search <term>", "Filter banks by name or code")
  .action(banksCommand);

program
  .command("resolve <account_number> <bank_code>")
  .description("Resolve a bank account (name enquiry)")
  .option("--json", "Output raw JSON")
  .action(resolveCommand);

program
  .command("balance")
  .description("Show wallet balance")
  .option("--json", "Output raw JSON")
  .action(balanceCommand);

// Webhooks
program
  .command("listen")
  .description("Start a local webhook listener")
  .option("-p, --port <port>", "Port to listen on", "4242")
  .option("-f, --forward <url>", "Forward events to a local URL")
  .action(listenCommand);

program
  .command("trigger <event>")
  .description("Send a test webhook event (e.g. charge.success)")
  .option("-u, --url <url>", "Target URL", "http://localhost:4242")
  .action(triggerCommand);

program.parse();
