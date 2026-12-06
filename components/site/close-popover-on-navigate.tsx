"use client";

import { useEffect } from "react";

/** Links can't dismiss a native popover, so close it when one inside is clicked. */
export function ClosePopoverOnNavigate({ id }: { id: string }) {
  useEffect(() => {
    const popover = document.getElementById(id);
    if (!popover) return;

    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest("a")) popover.hidePopover();
    };

    popover.addEventListener("click", onClick);
    return () => popover.removeEventListener("click", onClick);
  }, [id]);

  return null;
}
