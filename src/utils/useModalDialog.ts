import { useEffect, useRef } from "react";

// Opens a <dialog> as a modal when the component mounts, and closes it when it unmounts.
// Attach the returned ref to the <dialog>.
export function useModalDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return dialogRef;
}
