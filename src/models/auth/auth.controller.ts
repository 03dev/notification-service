import { authService } from "../auth/auth.service";
// import { AppRequest, AuthenticatedRequest } from "../../types/request.types";
import { Request, Response } from "express";
import { RegisterSchemaInput, LoginSchemaInput } from "../../validator/auth.validator";
// import { getValidated } from "../../utils/getValidated";

export const registerUser = async (
    // req: AppRequest<RegisterSchemaInput>,
    req: Request<{}, RegisterSchemaInput>,
    res: Response,
) => {
    // const body = getValidated(req, "body");

    await authService.registerUser(req.body);

    res.status(201).json({
        message: "User register successfully",
    });
}

export const loginUser = async (
    req: Request<{}, unknown, LoginSchemaInput>,
    res: Response,
) => {
    const { user, accessToken, refreshToken} = await authService.loginUser(req.body);

    res.status(200).json({
        data: {
            user,
            accessToken,
            refreshToken
        },
        message: "User login successfully"
    });
}