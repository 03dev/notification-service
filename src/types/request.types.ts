// Old code
// import { Request } from "express";

// export interface AppRequest
// <
//     TBody = unknown,
//     TQuery = unknown,
//     TParams = unknown,
// > extends Request {
//     user?: {
//         id: string
//     }
//     validated?: {
//         body?: TBody;
//         query?: TQuery;
//         params?: TParams;
//     }
// }

// export interface AuthenticatedRequest
// <
//     TBody = unknown,
//     TQuery = unknown,
//     TParams = unknown
// >
//  extends AppRequest<TBody, TQuery, TParams> {
//     user: {
//         id: string
//     }
// }

declare global {
    namespace Express {
        interface Request {
            user?: { id: string};
        }
    }
}

export {};