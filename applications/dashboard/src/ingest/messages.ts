export const UNAUTHORIZED_REASON = "The ingest token is missing or wrong.";
export const TOO_LARGE_REASON = "The batch is larger than the size cap.";
export const NOT_JSON_REASON = "The body is not valid JSON.";
export const NO_RUN_REASON = "The batch holds no run: it has no invoke_agent span.";
export const UNSAFE_RUN_ID_REASON = "The run id is not made of lowercase hexadecimal characters.";
export const TIME_OUT_OF_RANGE_REASON = "A span time is before 2020 or in the future.";
export const UNAVAILABLE_REASON = "Hone could not store the run. Try again later.";
export const ROOT_PATH_LABEL = "body";
