export type SelectedTarget = {
  line: number;
  column: number;
  anchor: HTMLElement;
};

export type ResumeComment = {
  id: string;
  line: number;
  column: number;
  elementPath: string | null;
  text: string;
  ts: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  ts: string;
};

export type EditOp =
  | { kind: "set-text"; value: string }
  | { kind: "set-style"; key: string; value: string | null };

export type StyleSnapshot = {
  fontSize: number;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  fontFamily: string;
  color: string;
  backgroundColor: string | null;
  opacity: number;
  textAlign: "left" | "center" | "right" | "justify";
  lineHeight: number | null;
  letterSpacing: number;
  text: string | null;
  margin: number | null;
  padding: number | null;
  borderWidth: number | null;
  borderStyle: string | null;
  borderColor: string | null;
  borderRadius: number | null;
  width: number | null;
  height: number | null;
  boxShadow: string | null;
  display: string | null;
  overflow: string | null;
};
