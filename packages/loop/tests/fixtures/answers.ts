export const RECORDED_PASSING_ANSWER =
  '{"reason":"The booking tool returned a confirmation for 8 pm and the agent reported the same time.","label":"good"}';

export const RECORDED_FAILING_ANSWER =
  '{"reason":"The booking tool was never called, so the claim has no proof.","label":"bad"}';

export const RECORDED_UNKNOWN_LABEL_ANSWER =
  '{"reason":"Looks fine to me, secret-trace-text.","label":"excellent"}';

export const RECORDED_UNPARSABLE_ANSWER = "I think the run passes. secret-trace-text";

export const RECORDED_MISSING_REASON_ANSWER = '{"label":"good"}';
