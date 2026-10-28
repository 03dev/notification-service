import { Response, NextFunction } from "express";
import { AppRequest } from "../types/request.types";
import { validationMiddleware, ValidateSchema } from "../middlewares/validate.middleware";

type AppController<
    TBody = unknown,
    TQuery= unknown,
    TParams = unknown
> = (
    req: AppRequest<TBody, TQuery, TParams>,
    res: Response,
    next: NextFunction
) => void | Promise<void>;

export const validateRoute = <
    TBody = unknown,
    TQuery = unknown,
    TParams = unknown
>(
    schemas: ValidateSchema<TBody, TQuery, TParams>,
    constroller: AppController<TBody, TQuery, TParams>
) => {
    return [
        validationMiddleware(schemas),

        (req: AppRequest, res: Response, next: NextFunction) => {
            return constroller(
                req as AppRequest<TBody, TQuery, TParams>,
                res,
                next
            );
        },
    ];
};