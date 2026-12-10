"use client";

import { useState } from "react";

export function SpoilerText({ text }: { text: string }) {
  const [shown, setShown] = useState(false);

  if (shown) return <p className="review-text">{text}</p>;

  return (
    <button type="button" className="spoiler-btn" onClick={() => setShown(true)}>
      هذه المراجعة تحتوي على حرق. اضغط لإظهار النص.
    </button>
  );
}
