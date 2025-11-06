import { useCallback, useEffect } from "react";

export const useSaveShortcut = (onSave: () => void) => {
  const handler = useCallback(
    (event: KeyboardEvent) => {
      event.preventDefault();
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key === "s" || event.key === "S")
      ) {
        event.preventDefault();
        onSave();
      }
    },
    [onSave]
  );

  useEffect(() => {
    window.addEventListener("keydown", handler);

    return () => {
      window.removeEventListener("keydown", handler);
    };
  }, [handler]);
};
