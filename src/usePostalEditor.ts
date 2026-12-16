import {
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { normalizeZip } from "./csv";

export const postalDigits = (text: string) =>
  normalizeZip(text).replace(/\D/g, "");

function snapshot(input: HTMLInputElement) {
  return {
    value: input.value,
    start: input.selectionStart ?? 0,
    end: input.selectionEnd ?? 0,
  };
}
type Edit = ReturnType<typeof snapshot>;

export function usePostalEditor(commit: (value: string) => void) {
  const inputRef = useRef<HTMLInputElement>(null);
  const touch =
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches;
  const [direct, setDirect] = useState(!touch);
  const undo = useRef<Edit[]>([]);
  const redo = useRef<Edit[]>([]);

  function reset() {
    undo.current = [];
    redo.current = [];
  }

  function restore(input: HTMLInputElement, next: Edit) {
    input.value = next.value;
    input.setSelectionRange(next.start, next.end);
    commit(next.value);
  }

  function replace(
    text: string,
    operation: "insert" | "back" | "delete" | "select" = "insert",
  ) {
    const input = inputRef.current;
    if (!input?.readOnly) return;
    const before = snapshot(input);
    let { start, end } = before;
    if (operation === "select") {
      start = 0;
      end = input.value.length;
    }
    if (start === end) {
      if (operation === "back") start = Math.max(0, start - 1);
      if (operation === "delete") end = Math.min(input.value.length, end + 1);
    }
    const digits = postalDigits(text).slice(
      0,
      Math.max(0, 7 - input.value.length + end - start),
    );
    if (!digits && operation === "insert") return;
    const value = input.value.slice(0, start) + digits + input.value.slice(end);
    const caret = start + digits.length;
    if (value === before.value) {
      input.setSelectionRange(caret, caret);
      return;
    }
    undo.current.push(before);
    if (undo.current.length > 100) undo.current.shift();
    redo.current = [];
    restore(input, { value, start: caret, end: caret });
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey) return;
    if (e.metaKey || e.ctrlKey) {
      const key = e.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      e.preventDefault();
      const forward = key === "y" || e.shiftKey;
      const edit = (forward ? redo : undo).current.pop();
      if (edit) {
        (forward ? undo : redo).current.push(snapshot(e.currentTarget));
        restore(e.currentTarget, edit);
      }
      return;
    }
    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      replace("", e.key === "Backspace" ? "back" : "delete");
      return;
    }
    if (e.shiftKey) return;
    const digit = /^[0-9０-９]$/.test(e.key)
      ? e.key
      : /^(Process|Unidentified)$/.test(e.key)
        ? /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]
        : undefined;
    if (digit) {
      e.preventDefault();
      replace(digit);
    }
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    replace(e.clipboardData.getData("text/plain"));
  }

  function onCut(e: ClipboardEvent<HTMLInputElement>) {
    const { value, start, end } = snapshot(e.currentTarget);
    if (start === end) return;
    e.preventDefault();
    e.clipboardData.setData("text/plain", value.slice(start, end));
    replace("", "delete");
  }

  return {
    inputRef,
    direct,
    touch,
    reset,
    toggle() {
      reset();
      setDirect(!direct);
      inputRef.current?.focus();
    },
    select(code: string) {
      if (direct) replace(code, "select");
      else commit(code);
    },
    handlers: direct ? { readOnly: true, onKeyDown, onPaste, onCut } : {},
  };
}
