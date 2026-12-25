import { useState, useEffect } from "react";
import type { Row } from "./csv";
import { loadPrinter, savePrinter } from "./printer";
import { defaults } from "./sheet";

export function useAddressBook() {
  const [rows, setRows] = useState<Row[]>([]);
  const [file, setFile] = useState("");
  const [excluded, setExcluded] = useState(new Set<Row>());
  const [previewRow, setPreviewRow] = useState<Row>();
  const [settings, setSettings] = useState(() => ({
    ...defaults,
    ...loadPrinter(),
  }));
  useEffect(() => savePrinter(settings), [settings]);
  const [savedDirty, setSavedDirty] = useState(false);
  const [draftDirty, setDraftDirty] = useState(false);
  const [generation, setGeneration] = useState(0);
  const dirty = savedDirty || draftDirty;
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function replace(data: Row[], name: string) {
    setRows(data);
    setFile(name);
    setSavedDirty(false);
    setDraftDirty(false);
    setPreviewRow(undefined);
    setExcluded(new Set());
    setGeneration((n) => n + 1);
  }
  function update(updated: Row[], edited: number | null) {
    const kept = new Set(updated);
    const track = (r: Row) =>
      edited !== null && r === rows[edited] ? updated[edited] : r;
    setExcluded(new Set([...excluded].map(track).filter((r) => kept.has(r))));
    const current = previewRow && track(previewRow);
    setPreviewRow(current && kept.has(current) ? current : undefined);
    setRows(updated);
    setSavedDirty(true);
    setFile("");
  }
  return {
    rows,
    file,
    excluded,
    setExcluded,
    previewRow,
    setPreviewRow,
    settings,
    setSettings,
    savedDirty,
    setSavedDirty,
    draftDirty,
    setDraftDirty,
    dirty,
    replace,
    update,
    generation,
  };
}
export type AddressBook = ReturnType<typeof useAddressBook>;
