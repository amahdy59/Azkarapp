import { useEffect, useState } from "react";

function remaining(deadline: number | null) {
  return deadline === null ? 0 : Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

/** Reconcile with wall time after background throttling. Stop scheduling at expiry. */
export function useDeadlineSeconds(deadline: number | null) {
  const [seconds, setSeconds] = useState(() => remaining(deadline));
  useEffect(() => {
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      const next = remaining(deadline);
      setSeconds(next);
      if (next && !document.hidden) timer = window.setTimeout(update, 1000);
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [deadline]);
  return seconds;
}
