import {
  useRef,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface A4PageProps {
  children: ReactNode;
  /** 當內容溢出時回調，傳入警告訊息陣列 */
  onOverflow?: (warnings: string[]) => void;
  /** 是否省略預設內邊距 (20mm 18mm) */
  noPadding?: boolean;
}

/**
 * A4Page — A4 硬性容器 + 溢出檢測
 *
 * 核心職責：
 * 1. 嚴格鎖定 210mm × 297mm 邊界（CSS class `a4-page` 控制）
 * 2. 使用 ResizeObserver 檢測子內容是否溢出
 * 3. 溢出時在邊緣繪製紅色警告，並通過 onOverflow 回調輸出
 *
 * Agent 注意：開發時請隨時查看溢出警告，內容超出一頁時需自動縮減字數或調整排版。
 */
export function A4Page({ children, onOverflow, noPadding }: A4PageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [overflow, setOverflow] = useState<{
    isOverflowing: boolean;
    delta: number;
    warnings: string[];
  }>({ isOverflowing: false, delta: 0, warnings: [] });

  useEffect(() => {
    const page = pageRef.current;
    const content = contentRef.current;
    if (!page || !content) return;

    const checkOverflow = () => {
      const pageHeight = page.clientHeight;
      const contentHeight = content.scrollHeight;
      const delta = contentHeight - pageHeight;

      if (delta > 1) {
        const warnings = [
          `內容超出 A4 邊界 ${Math.ceil(delta)}px（頁面高度 ${pageHeight}px，內容 ${contentHeight}px）`,
          "請縮減字數或調整行距/間距以適合一頁 A4",
        ];
        setOverflow({ isOverflowing: true, delta, warnings });
        onOverflow?.(warnings);
      } else {
        setOverflow({ isOverflowing: false, delta: 0, warnings: [] });
        onOverflow?.([]);
      }
    };

    // 使用 ResizeObserver 監聽尺寸變化
    const observer = new ResizeObserver(checkOverflow);
    observer.observe(content);
    observer.observe(page);

    checkOverflow();

    return () => observer.disconnect();
  }, [children, onOverflow]);

  return (
    <article
      ref={pageRef}
      className={[
        "a4-page",
        "flex flex-col items-start justify-start text-left",
        noPadding ? "a4-page-no-padding" : "",
        overflow.isOverflowing ? "ring-2 ring-red-500" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="region"
      aria-label="A4 履歷頁面"
    >
      <div ref={contentRef} className="a4-page-content">
        {children}
      </div>

      {overflow.isOverflowing && (
        <div
          className="a4-overflow-indicator"
          role="alert"
          aria-live="polite"
        >
          ⚠ 內容溢出 {Math.ceil(overflow.delta)}px — 請縮減內容以適合一頁 A4
        </div>
      )}

      {overflow.isOverflowing && (
        <div
          aria-hidden="true"
          style={{ display: "none" }}
          data-agent-overflow={JSON.stringify({
            delta: Math.ceil(overflow.delta),
            pageHeight: pageRef.current?.clientHeight,
            contentHeight: contentRef.current?.scrollHeight,
            hint: "請自動縮減字數或調整排版參數，確保內容不超過 A4 一頁。",
          })}
        />
      )}
    </article>
  );
}
