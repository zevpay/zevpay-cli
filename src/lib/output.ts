import chalk from "chalk";

export function formatAmount(kobo: number): string {
  const naira = kobo / 100;
  return `₦${naira.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
}

export function formatStatus(status: string): string {
  switch (status) {
    case "completed":
    case "success":
    case "paid":
    case "active":
      return chalk.green(status);
    case "pending":
    case "sent":
    case "draft":
      return chalk.yellow(status);
    case "failed":
    case "expired":
    case "cancelled":
    case "deactivated":
      return chalk.red(status);
    case "reversed":
      return chalk.magenta(status);
    default:
      return chalk.dim(status);
  }
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

export function printJson(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

export function printKeyValue(pairs: [string, string | undefined][]): void {
  const maxLen = Math.max(...pairs.map(([k]) => k.length));
  for (const [key, value] of pairs) {
    if (value !== undefined) {
      console.log(`  ${chalk.dim(key.padEnd(maxLen))}  ${value}`);
    }
  }
}

export function handleError(err: unknown): void {
  if (err instanceof Error) {
    const anyErr = err as Record<string, unknown>;
    if (anyErr.statusCode) {
      console.error(
        chalk.red(`Error ${anyErr.statusCode}: ${err.message}`),
      );
      if (anyErr.details) {
        console.error(chalk.dim(JSON.stringify(anyErr.details, null, 2)));
      }
    } else {
      console.error(chalk.red(err.message));
    }
  } else {
    console.error(chalk.red("An unexpected error occurred."));
  }
  process.exit(1);
}
