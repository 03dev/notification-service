import { AppError} from "./AppError";

export class NotFoundError extends AppError  {
    constructor(message: string = "Not Found", details?: Record<string, unknown>) {
        super(message, 404, true, details);
    }
}