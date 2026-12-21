import { useEffect, useRef, useState } from "react";
import type { Props } from "./levels";
import { matchesCode, newCode, errors } from "./verification";

function CodeArt({ code }: { code: string }) {
  const chars = code.split("");
  const noise = (i: number) => chars[i % 5].charCodeAt(0) * (i + 13);
  return (
    <svg
      viewBox="0 0 300 90"
      role="img"
      aria-label={"驗證碼 " + chars.join(" ")}
    >
      <rect width="300" height="90" fill="#fff9dc" />
      {Array.from({ length: 76 }, (_, i) => (
        <circle
          key={i}
          cx={noise(i) % 300}
          cy={noise(i + 7) % 90}
          r={1 + (i % 2)}
          fill="#998558"
          opacity=".4"
        />
      ))}
      <path
        d="M0 64Q80 0 170 55T300 23M0 14Q110 87 300 40"
        fill="none"
        stroke="#c55b40"
        strokeWidth="3"
        opacity=".6"
      />
      {chars.map((ch, i) => (
        <text
          key={i}
          transform={`translate(${40 + 55 * i + (noise(i) % 7) - 3} ${64 + (noise(i) % 9) - 4}) rotate(${(noise(i + 3) % 23) - 11} 0 -18)`}
          textAnchor="middle"
          fontFamily="Consolas,monospace"
          fontSize="51"
          fontWeight="900"
          fill="#171717"
        >
          {ch}
        </text>
      ))}
    </svg>
  );
}
export function CodeCheck({ g, act, paused, clearFeedback }: Props) {
  const [code, change] = useState(() => newCode());
  const [plain, toggle] = useState(false);
  const [error, report] = useState("");
  const [count, setCount] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  // iOS may resize only the visual viewport when the keyboard opens.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || paused) return;
    const root = document.documentElement;
    let frame = 0;
    function fit() {
      if (!viewport) return;
      const compact =
        viewport.scale === 1 && viewport.height < innerHeight - 90;
      root.classList.toggle("softKeyboard", compact);
      if (!compact) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const form = input.current?.form;
        if (!form || !viewport) return;
        const top = form.querySelector(".codeArt")!.getBoundingClientRect().top;
        const bottom = form
          .querySelector(".codeEntry")!
          .getBoundingClientRect().bottom;
        const delta = bottom - viewport.offsetTop - viewport.height + 6;
        if (delta > 1 || top < viewport.offsetTop)
          window.scrollBy(0, delta > 1 ? delta : top - viewport.offsetTop - 5);
      });
    }
    fit();
    viewport.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", fit);
      root.classList.remove("softKeyboard");
    };
  }, [paused]);
  function renew(message = "") {
    if (!message) clearFeedback?.();
    change(newCode(code));
    if (message) {
      const el = input.current!;
      el.classList.remove("rejected");
      void el.offsetWidth;
      el.classList.add("rejected");
    }
    report(message);
    setCount(0);
    input.current!.value = "";
    input.current!.focus();
  }
  return (
    <form
      className="codeCheck"
      onSubmit={(e) => {
        e.preventDefault();
        if (paused || g.paused || g.phase !== "PLAYING") return;
        if (matchesCode(input.current!.value, code)) {
          act(true, true);
          return;
        }
        const message = errors[g.codeFailures % errors.length];
        act(false, false, message);
        if (!g.done) {
          g.codeFailures++;
          renew(message);
        }
      }}
    >
      <b className="taskLine">
        <span>02 / 02</span>輸入圖中的 5 碼英數
      </b>
      <div className="codeArt" aria-live="polite">
        {plain ? (
          <strong>{code.split("").join(" ")}</strong>
        ) : (
          <CodeArt code={code} />
        )}
      </div>
      <div className="codeTools">
        <button type="button" onClick={() => renew()}>
          ↻ 換一組
        </button>
        <button
          type="button"
          aria-pressed={plain}
          onClick={() => toggle(!plain)}
        >
          {plain ? "圖像版" : "文字版"}
        </button>
      </div>
      <div className="codeEntry" data-invalid={!!error}>
        <input
          ref={input}
          aria-label="輸入驗證碼"
          aria-describedby="codeHint"
          onChange={(e) => {
            setCount(e.target.value.length);
            if (error || !count) clearFeedback?.();
            report("");
          }}
          autoFocus
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={5}
          placeholder="英數 5 碼"
          onKeyDown={(e) => {
            if (e.key === " " || (e.key === "Enter" && e.repeat))
              e.preventDefault();
          }}
        />
        <button className="primary" type="submit">
          確認驗證碼
        </button>
      </div>
      <small
        id="codeHint"
        role="status"
        data-state={error ? "bad" : count ? "typing" : "good"}
      >
        {error
          ? "✕ 驗證碼錯誤，請輸入上方新碼。"
          : count
            ? count === 5
              ? "已輸入 5 碼，請按「確認驗證碼」。"
              : count + " / 5　英文字母不分大小寫"
            : "✓ 蓄力完成！英文字母不分大小寫。"}
      </small>
    </form>
  );
}
