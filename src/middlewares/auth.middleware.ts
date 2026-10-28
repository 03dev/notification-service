import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UnauthorizedError } from "../errors/UnauthorizedError";

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    // 1- Is there a wristband at all?
    if (!header?.startsWith("Bearer ")) {
        throw new UnauthorizedError("Missing or malformed Authorized header");
    }

    const token = header.slice(7); // remove "Bearer "

    // 2- Is the wristband real and not expired?
    let payload;
    try {
        payload = jwt.verify(token, env.ACCESS_TOKEN_SECRET);
    } catch {
        throw new UnauthorizedError("Invalid or expired token");
    }

    // 3- Does it carry a user id?
    if (typeof payload === "string" || !payload.sub) {
        throw new UnauthorizedError("Invalid token payload");
    }

    // 4- Remember who this is for the controllers
    req.user = { id: payload.sub };
    next();
}