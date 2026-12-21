import { useLayoutEffect, useRef } from "react";
import { registry, ids, collected, type Badge } from "./game";
import { Tardy } from "./Home";
import "./achievement.css";

type Props = {
  badge: Badge;
  next: boolean;
  resume: boolean;
  description: string;
  dismiss: () => void;
};

export function Achievement({
  badge,
  next,
  resume,
  description,
  dismiss,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const total = ids.filter((id) => id in collected).length;
  return (
    <dialog
      ref={ref}
      className="achievement"
      aria-labelledby="awardTitle"
      aria-describedby="awardDetails"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      <div className="awardBand">
        <span>✦ 隱藏成就解鎖</span>
        <span>NO. {String(ids.indexOf(badge) + 1).padStart(2, "0")}</span>
      </div>
      <div className="awardBody">
        <div className="awardArt" aria-hidden="true">
          <Tardy mood="celebrate" />
          <b className="awardSeal">認證</b>
        </div>
        <h2 id="awardTitle">{registry[badge][0]}</h2>
        <p id="awardDetails">{description}</p>
        <div className="awardCount">
          秘密檔案　{total} / {ids.length}
          {resume && "　・　計時已暫停"}
        </div>
        <button type="button" className="yellow" onClick={dismiss}>
          {next ? "查看下一個成就" : resume ? "收下並繼續遊戲" : "收下成就"}
        </button>
      </div>
    </dialog>
  );
}
