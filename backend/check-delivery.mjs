import { readFileSync } from "node:fs";
import { validateDelivery } from "../frontend/src/lib/delivery.js";

const [delivery, products] = JSON.parse(readFileSync(0, "utf8"));
process.stdout.write(JSON.stringify(validateDelivery(delivery, products)));
