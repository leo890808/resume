import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { ResumeData, Profile } from "@open-resume/core";

const STORAGE_PREFIX = "open-resume:data:";

export function loadData(resumeId: string): ResumeData | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + resumeId);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveData(resumeId: string, data: ResumeData): void {
  localStorage.setItem(STORAGE_PREFIX + resumeId, JSON.stringify(data));
}

export async function fetchDataFromServer(resumeId: string): Promise<ResumeData | null> {
  try {
    const res = await fetch(`/__load-resume?resumeId=${encodeURIComponent(resumeId)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function persistToFile(resumeId: string, data: ResumeData): void {
  fetch("/__save-resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeId, data }),
  }).catch(() => {});
}

export function clearData(resumeId: string): void {
  localStorage.removeItem(STORAGE_PREFIX + resumeId);
}

export function defaultProfile(): Profile {
  return {
    name: "",
    title: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    summary: "",
  };
}

export function emptyResumeData(): ResumeData {
  return {
    profile: defaultProfile(),
    experiences: [],
    projects: [],
    skillGroups: [],
  };
}

type ResumeDataCtx = {
  data: ResumeData;
  update: (patch: Partial<ResumeData> | ((prev: ResumeData) => ResumeData)) => void;
  dirty: boolean;
  resumeId: string;
  saveToFile: () => void;
};

const Ctx = createContext<ResumeDataCtx | null>(null);

export function useResumeData(): ResumeDataCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useResumeData must be used inside <ResumeDataProvider>");
  return v;
}

export function ResumeDataProvider({
  resumeId,
  initialData,
  children,
}: {
  resumeId: string;
  initialData: ResumeData;
  children: ReactNode;
}) {
  const [data, setData] = useState<ResumeData>(initialData);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const dataRef = useRef(data);
  dataRef.current = data;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchDataFromServer(resumeId).then((serverData) => {
      if (cancelled) return;
      if (serverData) {
        setData(serverData);
        setDirty(false);
      }
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [resumeId, initialData]);

  useEffect(() => {
    if (!dirty) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      saveData(resumeId, data);
      setDirty(false);
    }, 400);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [data, dirty, resumeId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (dirtyRef.current) {
        saveData(resumeId, dataRef.current);
        persistToFile(resumeId, dataRef.current);
      }
    };
  }, []);

  const update = useCallback(
    (patch: Partial<ResumeData> | ((prev: ResumeData) => ResumeData)) => {
      setData((prev) => {
        const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
        return next;
      });
      setDirty(true);
    },
    [],
  );

  const saveToFile = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const currentData = dataRef.current;
    saveData(resumeId, currentData);
    persistToFile(resumeId, currentData);
    setDirty(false);
  }, [resumeId]);

  return (
    <Ctx.Provider value={{ data, update, dirty, resumeId, saveToFile }}>
      {children}
    </Ctx.Provider>
  );
}
