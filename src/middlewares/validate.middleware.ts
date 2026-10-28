import { Request, Response, NextFunction } from "express";
import { z, ZodType } from "zod";
import { BadRequestError } from "../errors/BadRequestError.js";
// import { AppRequest } from "../types/request.types.js";


// Old code
// export interface ValidateSchema<TBody, TQuery, TParams> {
//     body?: z.ZodType<TBody>;
//     query?: z.ZodType<TQuery>;
//     params?: z.ZodType<TParams>;
// }

// export const validationMiddleware = <TBody = unknown, TQuery = unknown, TParams = unknown> (schemas: ValidateSchema<TBody, TQuery, TParams>) => {
//     return (req: AppRequest, res: Response, next: NextFunction) => {
//         if (schemas.body) {
//             const result = schemas.body.safeParse(req.body);
//             if(!result.success) {
//                 throw new BadRequestError(
//                     "Validation failed",
//                     result.error.flatten().fieldErrors as Record<string, unknown>
//                 );
//             }
//             req.validated = {...req.validated, body: result.data}
//         }

//         if (schemas.query) {
//             const result = schemas.query.safeParse(req.query);
//             if(!result.success) {
//                 throw new BadRequestError(
//                     "Invalid query parameters",
//                     result.error.flatten().fieldErrors as Record<string, unknown>
//                 )
//             }
//             req.validated = {...req.validated, query: result.data}
//         }

//         if (schemas.params) {
//             const result = schemas.params.safeParse(req.params);
//             if(!result.success) {
//                 throw new BadRequestError(
//                     "Invalid route parameters",
//                     result.error.flatten().fieldErrors as Record<string, unknown>
//                 )
//             }
//             req.validated = {...req.validated, params: result.data}
//         }
//         next();
//     }
// }


interface Schemas {
    body?: ZodType;
    query?: ZodType;
    params?: ZodType;
}

export const validate = (schemas: Schemas) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        for ( const key of ["body", "query", "params"] as const) {
            const schema = schemas[key];
            if(!schema) continue;

            const result = schema.safeParse(req[key]);
            if(!result.success) {
                throw new BadRequestError(
                    `Invalid ${key}`,
                    result.error.flatten().fieldErrors as Record<string, unknown>,
                );
            }

            // Put the cleaned data back in the same place.
            // defineProperty is used because req.query can be read-only in Express 5.
            Object.defineProperty(req, key, {
                value: result.data,
                writable: true,
                configurable: true,
            });
        }
        next();
    }
}