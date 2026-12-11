import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { env } from "../config/env.js";
import { ConflictError } from "../errors/ConflictError.js";
import { Prisma } from "../generated/prisma/client.js";
import { NotFoundError } from "../errors/NotFoundError.js";

export const errorMiddleware = (
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const isDevelopment = env.NODE_ENV === "development";
    let error = err;

    // Handle Prisma known errors
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        switch (err.code) {
            case "P2002":
                error = new ConflictError("A record with this value already exists",{
                    target: err.meta?.target ?? "unknown",
                });
                break;
            
            case "P2025":
                error = new NotFoundError("The request record was not found", {
                    target: err.meta?.target ?? "unknown",
                });
                break;
        }
    }

    // Handle known operational errors
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
            details: error.details,
        });
    }

    // Unknown error (unexpected)
    console.log("Unexpected error: ", error)

    // Send generic error message
    if (error instanceof Error) {
        return res.status(500).json({
            success: false,
            message: isDevelopment ? error.message : "Internal Server Error",

            ...(isDevelopment && {
                stack: error.stack,
            }),
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
}