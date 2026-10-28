import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../errors/UnauthorizedError.js"

interface AccessTokenPayload {
    sub: string;
}

interface RefreshTokenPayload {
    id: string;
    tokenId: string;
}

type ExpiryUnit = "s" | "m" | "h" | "d";

const unitMs: Record<ExpiryUnit, number> = {
    s: 1_000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
};


export const generateAccessToken = (payload: AccessTokenPayload) => {
    return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
}

export const generateRefreshToken = (payload: RefreshTokenPayload) => {
    return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
}

export const verifyAccessToken = (token: string): AccessTokenPayload => {
    try {
        return jwt.verify(token, env.ACCESS_TOKEN_SECRET) as AccessTokenPayload;
    } catch (error) {
        throw new UnauthorizedError("Invalid access token");
    }
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
    try {
        return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as RefreshTokenPayload;
    } catch (error) {
        throw new UnauthorizedError("Invalid refresh token");
    }
};

export const parseExpiryMs = (expiry: string): number => {
    const match = expiry.match(/^(\d+)(s|m|h|d)$/);

    if (!match) {
        throw new Error(`Invalid expiry format: ${expiry}`);
    }

    const value = Number(match[1]);
    const unit = match[2] as ExpiryUnit;

    return value * unitMs[unit];
}