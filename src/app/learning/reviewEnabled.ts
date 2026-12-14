declare const __LEARNING_REVIEW__: boolean;
export const learningReviewEnabled =
  import.meta.env.DEV || (typeof __LEARNING_REVIEW__ !== "undefined" && __LEARNING_REVIEW__);
