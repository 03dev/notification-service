import { AppRequest } from "../types/request.types";
import { BadRequestError } from "../errors/BadRequestError";

type ValidatedSection = "body" | "query" | "params";

type ValidatedData<
  TBody,
  TQuery,
  TParams,
  TSection extends ValidatedSection
> = {
  body: TBody;
  query: TQuery;
  params: TParams;
}[TSection];

export function getValidated
<
    TBody,
    TQuery,
    TParams,
    TSection extends ValidatedSection
>(
    req: AppRequest<TBody, TQuery, TParams>,
    section: TSection
) {
    const data = req.validated?.[section];

    if(data === undefined) {
        throw new BadRequestError(`Validated request ${section} is missing.`);
    }

     return data as ValidatedData<TBody, TQuery, TParams, TSection>;
}