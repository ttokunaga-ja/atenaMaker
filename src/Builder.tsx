import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  empty,
  errors,
  exportCsv,
  normalizeZip,
  readCsv,
  type Row,
} from "./csv";
import { findAddresses, loadPostalDictionary, type Address } from "./postal";
import "./builder.css";

const kinds = [
  "個人",
  "法人",
  "法人担当者",
  "個人差出人",
  "法人差出人",
] as const;
type Kind = (typeof kinds)[number];
const blankAddress: Address = ["", "", ""];

function kindOf(row: Row): Kind {
  if (row.種別 === "差出人") return row.法人名 ? "法人差出人" : "個人差出人";
  if (!row.法人名) return "個人";
  return row.氏名 ? "法人担当者" : "法人";
}

function summary(row: Row) {
  return [row.法人名, row.部署名, row.役職名, row.氏名]
    .filter(Boolean)
    .join(" ");
}

export default function Builder() {
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState(empty);
  const [kind, setKind] = useState<Kind>("個人");
  const [wholeAddress, setWholeAddress] = useState(false);
  const [address, setAddress] = useState<Address>(blankAddress);
  const [number, setNumber] = useState("");
  const [savedDirty, setSavedDirty] = useState(false);
  const [draftDirty, setDraftDirty] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [options, setOptions] = useState<Address[]>([]);
  const [lookupStatus, setLookupStatus] = useState("");
  const [date, setDate] = useState("");
  const searchId = useRef(0);
  const inputId = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!savedDirty && !draftDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [savedDirty, draftDirty]);

  const sender = kind.endsWith("差出人");
  const company = kind.startsWith("法人");
  const person = kind !== "法人";
  const canDiscardDraft = () =>
    !draftDirty || window.confirm("編集中の入力を破棄しますか？");
  const canReplace = () =>
    !(draftDirty || savedDirty) ||
    window.confirm("保存していない変更を破棄しますか？");

  function clearSearch() {
    searchId.current++;
    setOptions([]);
    setLookupStatus("");
  }

  function openRow(row: Row = empty(), index: number | null = null) {
    clearSearch();
    setEditing(index);
    setDraft({ ...row });
    setKind(kindOf(row));
    setWholeAddress(index !== null);
    setAddress(blankAddress);
    setNumber("");
    setDraftDirty(false);
    setMessages([]);
  }

  function edit(index: number) {
    if (!canDiscardDraft()) return;
    openRow(rows[index], index);
    formRef.current?.scrollIntoView({ block: "start" });
  }

  function updateRows(updated: Row[]) {
    inputId.current++;
    setRows(updated);
    setSavedDirty(true);
  }

  function applyAddress(candidate: Address) {
    setAddress(candidate);
    setDraftDirty(true);
  }

  async function lookup(zip = normalizeZip(draft.郵便番号)) {
    if (!/^\d{7}$/.test(zip)) {
      setLookupStatus("郵便番号を7桁で入力してください。");
      return;
    }
    const request = ++searchId.current;
    setOptions([]);
    setLookupStatus("郵便番号辞書を読み込み中です…");
    try {
      const dictionary = await loadPostalDictionary();
      if (request !== searchId.current) return;
      setDate(dictionary.date);
      const candidates = findAddresses(dictionary, zip);
      if (candidates.length === 0) {
        setLookupStatus("該当する住所がありません。住所を手入力してください。");
      } else if (candidates.length === 1 && !wholeAddress) {
        applyAddress(candidates[0]);
        setLookupStatus("住所を入力しました。必要に応じて修正してください。");
      } else {
        setOptions(candidates);
        setLookupStatus(
          wholeAddress
            ? "住所候補を参考に、必要に応じて住所1を修正してください。"
            : "住所の候補を選択してください。",
        );
      }
    } catch {
      if (request === searchId.current)
        setLookupStatus(
          "辞書を取得できませんでした。住所を手入力するか、再検索してください。",
        );
    }
  }

  async function importRows(file: File) {
    if (!canReplace()) return;
    const request = ++inputId.current;
    try {
      const imported = await readCsv(file);
      if (request !== inputId.current) return;
      setRows(imported);
      setSavedDirty(false);
      openRow();
    } catch (error) {
      if (request === inputId.current)
        setMessages([
          error instanceof Error
            ? error.message
            : "CSVを読み込めませんでした。",
        ]);
    }
  }

  function saveRow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const row = {
      ...draft,
      種別: sender ? "差出人" : "宛名",
      郵便番号: normalizeZip(draft.郵便番号).replace(
        /^(\d{3})(\d{4})$/,
        "$1-$2",
      ),
      住所1: wholeAddress
        ? draft.住所1.trim()
        : [...address, number].map((part) => part.trim()).join(""),
      法人名: company ? draft.法人名.trim() : "",
      部署名: company ? draft.部署名.trim() : "",
      役職名: company ? draft.役職名.trim() : "",
      氏名: person ? draft.氏名.trim() : "",
      敬称: sender ? "" : draft.敬称.trim(),
    };
    const problems = errors(row);
    if (!wholeAddress && (!address[0].trim() || !address[1].trim()))
      problems.push("都道府県と市区町村を入力してください。");
    if (company && !row.法人名) problems.push("法人名を入力してください。");
    if (person && kind !== "法人差出人" && !row.氏名)
      problems.push("氏名を入力してください。");
    setMessages(problems);
    if (problems.length) return;
    if (
      !wholeAddress &&
      !number.trim() &&
      !window.confirm("番地が空欄です。この住所を登録しますか？")
    )
      return;
    updateRows(
      editing === null
        ? [...rows, row]
        : rows.map((item, index) => (index === editing ? row : item)),
    );
    openRow();
  }

  function move(index: number, offset: number) {
    const other = index + offset;
    const updated = [...rows];
    [updated[index], updated[other]] = [updated[other], updated[index]];
    if (editing === index) setEditing(other);
    else if (editing === other) setEditing(index);
    updateRows(updated);
  }

  function remove(index: number) {
    if (index === editing && !canDiscardDraft()) return;
    if (index === editing) openRow();
    else if (editing !== null && index < editing) setEditing(editing - 1);
    updateRows(rows.filter((_, rowIndex) => index !== rowIndex));
  }

  function field(key: keyof Row, label: string = key, required = false) {
    return (
      <label key={key}>
        {label}
        <input
          value={draft[key]}
          required={required}
          onChange={(event) => {
            const value = event.target.value;
            setDraft((current) => ({ ...current, [key]: value }));
            setDraftDirty(true);
            inputId.current++;
          }}
        />
      </label>
    );
  }

  const seen = new Set<string>();
  const duplicates = rows.map((row) => {
    const key = JSON.stringify(
      [
        row.種別 || "宛名",
        normalizeZip(row.郵便番号),
        row.住所1,
        row.住所2,
        row.法人名,
        row.部署名,
        row.役職名,
        row.氏名,
      ].map((part) => part.trim()),
    );
    const duplicate = seen.has(key);
    seen.add(key);
    return duplicate;
  });
  const invalid = rows.map(errors);

  return (
    <div className="builder">
      <h1>CSV作成</h1>
      <div className="builder-layout">
        <form
          autoComplete="off"
          className="card builder-form"
          onSubmit={saveRow}
          ref={formRef}
        >
          <h2>
            {editing === null
              ? "宛先・差出人を追加"
              : `${editing + 1}件目を編集`}
          </h2>
          <label>
            入力種別
            <select
              value={kind}
              onChange={(event) => {
                setKind(event.target.value as Kind);
                setDraftDirty(true);
              }}
            >
              {kinds.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          {company && field("法人名", "法人名", true)}
          {company && (
            <div className="builder-pair">
              {field("部署名")}
              {field("役職名")}
            </div>
          )}
          {person && field("氏名", "氏名", kind !== "法人差出人")}
          {!sender && field("敬称", "敬称（任意）")}
          <div className="builder-zip">
            <label>
              郵便番号
              <input
                required
                inputMode="numeric"
                value={draft.郵便番号}
                placeholder="100-0001"
                onChange={(event) => {
                  const value = event.target.value;
                  setDraft((current) => ({ ...current, 郵便番号: value }));
                  setDraftDirty(true);
                  inputId.current++;
                  clearSearch();
                  const zip = normalizeZip(value);
                  if (/^\d{7}$/.test(zip)) void lookup(zip);
                }}
              />
            </label>
            <button type="button" onClick={() => void lookup()}>
              住所検索
            </button>
          </div>
          {lookupStatus && (
            <p role="status" className="muted">
              {lookupStatus}
            </p>
          )}
          {date && (
            <p className="muted">
              日本郵便 全国の住所の郵便番号データ（{date}更新）
            </p>
          )}
          {options.length > 0 && wholeAddress && (
            <ul>
              {options.map((option) => (
                <li key={option.join("|")}>{option.join("")}</li>
              ))}
            </ul>
          )}
          {options.length > 0 && !wholeAddress && (
            <label>
              住所候補
              <select
                value=""
                onChange={(event) => {
                  if (!event.target.value) return;
                  applyAddress(options[Number(event.target.value)]);
                  setOptions([]);
                  setLookupStatus("");
                }}
              >
                <option value="">候補を選択</option>
                {options.map((option, index) => (
                  <option key={index} value={index}>
                    {option.join("")}
                  </option>
                ))}
              </select>
            </label>
          )}
          {wholeAddress ? (
            field("住所1", "住所1（都道府県から番地まで）", true)
          ) : (
            <>
              <div className="builder-pair">
                {["都道府県", "市区町村"].map((label, index) => (
                  <label key={label}>
                    {label}
                    <input
                      required
                      value={address[index]}
                      onChange={(event) => {
                        const value = event.target.value;
                        setAddress((current) =>
                          index === 0
                            ? [value, current[1], current[2]]
                            : [current[0], value, current[2]],
                        );
                        setDraftDirty(true);
                      }}
                    />
                  </label>
                ))}
              </div>
              <div className="builder-pair">
                <label>
                  町域
                  <input
                    value={address[2]}
                    onChange={(event) => {
                      const value = event.target.value;
                      setAddress((current) => [current[0], current[1], value]);
                      setDraftDirty(true);
                    }}
                  />
                </label>
                <label>
                  番地
                  <input
                    value={number}
                    onChange={(event) => {
                      setNumber(event.target.value);
                      setDraftDirty(true);
                    }}
                  />
                </label>
              </div>
            </>
          )}
          {field("住所2", "建物名・部屋番号")}
          {messages.length > 0 && (
            <ul className="error" role="alert">
              {messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
          <div className="actions">
            <button className="primary" type="submit">
              {editing === null ? "一覧に追加" : "変更を反映"}
            </button>
            {(editing !== null || draftDirty) && (
              <button
                type="button"
                onClick={() => {
                  if (canDiscardDraft()) openRow();
                }}
              >
                入力を取り消す
              </button>
            )}
          </div>
        </form>
        <section className="card builder-list">
          <h2>宛名一覧（{rows.length}件）</h2>
          <label>
            既存CSVを読み込む
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void importRows(file);
              }}
            />
          </label>
          {rows.length === 0 ? (
            <p className="muted">
              フォームから追加するか、既存CSVを読み込んでください。
            </p>
          ) : (
            <ol className="builder-rows">
              {rows.map((row, index) => (
                <li key={index}>
                  <strong>{summary(row) || "名前未入力"}</strong>
                  <p>
                    {[row.郵便番号, row.住所1, row.住所2]
                      .filter(Boolean)
                      .join(" ")}
                  </p>
                  {duplicates[index] && (
                    <p className="error">同じ宛名が一覧にあります。</p>
                  )}
                  {invalid[index].map((message) => (
                    <p className="error" key={message}>
                      {message}
                    </p>
                  ))}
                  <div className="actions">
                    <button type="button" onClick={() => edit(index)}>
                      編集
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRows([...rows, { ...row }])}
                    >
                      複製
                    </button>
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      aria-label={`${index + 1}件目を上へ`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === rows.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label={`${index + 1}件目を下へ`}
                    >
                      ↓
                    </button>
                    <button type="button" onClick={() => remove(index)}>
                      削除
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <div className="actions">
            <button
              className="primary"
              type="button"
              disabled={!rows.length || invalid.some((issues) => issues.length)}
              onClick={() => {
                if (
                  draftDirty &&
                  !window.confirm(
                    "編集中の内容はCSVに含まれません。一覧をダウンロードしますか？",
                  )
                )
                  return;
                exportCsv(rows);
                setSavedDirty(false);
              }}
            >
              CSVをダウンロード
            </button>
            <button
              type="button"
              disabled={!rows.length && !draftDirty}
              onClick={() => {
                if (!window.confirm("一覧と入力中の内容をすべて消去しますか？"))
                  return;
                inputId.current++;
                setRows([]);
                setSavedDirty(false);
                openRow();
              }}
            >
              全消去
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
