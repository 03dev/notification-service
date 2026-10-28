import { authRepository } from "./auth.repository";
import { LoginSchemaInput, RegisterSchemaInput } from "../../validator/auth.validator";
import { BadRequestError } from "../../errors/BadRequestError";
import { hashedFunction, compareFunction } from "../../utils/password.utils";
import { generateAccessToken, generateRefreshToken } from "../../utils/token.utils";
import { refreshTokenRepository } from "../refreshToken/refreshTokenRepository";
import { randomUUID } from "node:crypto";

class AuthService {
    async registerUser(data: RegisterSchemaInput) {
        const user = await authRepository.getUserByEmail(data.email);
        if (user) {
            throw new BadRequestError("User with this mail is already present.");
        }
        const hashedPassword = await hashedFunction(data.password);

        await authRepository.registerUser({ ...data, password: hashedPassword });
    }

    async loginUser(data: LoginSchemaInput) {
        const user = await authRepository.getUserByEmail(data.email);
        if (user) {
            const isMatch = await compareFunction(data.password, user.password);
            if (!isMatch) {
                throw new BadRequestError("Email or password is wrong");
            }
            const tokenId = randomUUID();
            const accessToken = generateAccessToken({sub: user.id});
            const refreshToken = generateRefreshToken({ id: user.id, tokenId });
            const hashedRefreshToken = await hashedFunction(refreshToken);
            await refreshTokenRepository.createRefreshToken(
                user.id,
                hashedRefreshToken,
                tokenId,
            );

            return { user, accessToken, refreshToken };
    
        } else {
            throw new BadRequestError("Email or password is wrong");
        }
    }
}

export const authService = new AuthService();