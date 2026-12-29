// Stops the live build while a company fact is unconfirmed.
// Development and staging builds only print the list.
import { waitingFor } from "../src/content/site.ts";

if (waitingFor.length > 0) {
  const live = process.env.VERCEL_ENV === "production";
  console.log(`${live ? "Live build stopped. " : ""}Still waiting for:\n- ${waitingFor.join("\n- ")}`);
  if (live) process.exit(1);
}
