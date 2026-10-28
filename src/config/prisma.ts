import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg} from "@prisma/adapter-pg";
import { Pool } from "pg";
import { env} from "./env.js";

const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

export const prisma = 
    globalForPrisma.prisma ?? 
    new PrismaClient({
        adapter,
        transactionOptions: {
            maxWait: 5000,
            timeout: 10000,
        },
        log: 
            env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"]
    });

    if(env.NODE_ENV !== "production") {
        globalForPrisma.prisma = prisma;
    }