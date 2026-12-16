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
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import ArrowDownward from "@mui/icons-material/ArrowDownward";
import ArrowUpward from "@mui/icons-material/ArrowUpward";
import Download from "@mui/icons-material/Download";
import Search from "@mui/icons-material/Search";
import UploadFile from "@mui/icons-material/UploadFile";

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
  const [confirmation, setConfirmation] = useState<{
    message: string;
    label: string;
    action: () => void;
    destructive: boolean;
  } | null>(null);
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
  function confirmAction(
    message: string,
    label: string,
    action: () => void,
    destructive = false,
  ) {
    setConfirmation({ message, label, action, destructive });
  }

  function discardDraft(action: () => void) {
    if (draftDirty)
      confirmAction("編集中の入力を破棄しますか？", "破棄する", action, true);
    else action();
  }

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
    discardDraft(() => {
      openRow(rows[index], index);
      formRef.current?.scrollIntoView({ block: "start" });
    });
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
    const commitRow = () => {
      updateRows(
        editing === null
          ? [...rows, row]
          : rows.map((item, index) => (index === editing ? row : item)),
      );
      openRow();
    };
    if (!wholeAddress && !number.trim())
      confirmAction(
        "番地が空欄です。この住所を登録しますか？",
        "登録する",
        commitRow,
      );
    else commitRow();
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
    const deleteRow = () => {
      if (index === editing) openRow();
      else if (editing !== null && index < editing) setEditing(editing - 1);
      updateRows(rows.filter((_, rowIndex) => index !== rowIndex));
    };
    if (index === editing) discardDraft(deleteRow);
    else deleteRow();
  }

  function field(key: keyof Row, label: string = key, required = false) {
    return (
      <TextField
        key={key}
        label={label}
        value={draft[key]}
        required={required}
        fullWidth
        onChange={(event) => {
          const value = event.target.value;
          setDraft((current) => ({ ...current, [key]: value }));
          setDraftDirty(true);
          inputId.current++;
        }}
      />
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
    <>
      <Typography variant="h3" component="h1" mb={3}>
        CSV作成
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "repeat(2, minmax(0, 1fr))",
          },
          alignItems: "start",
          gap: 3,
        }}
      >
        <Paper
          component="form"
          variant="outlined"
          autoComplete="off"
          onSubmit={saveRow}
          ref={formRef}
          sx={{ p: { xs: 2, sm: 3 }, scrollMarginTop: { xs: 120, md: 88 } }}
        >
          <Stack spacing={2}>
            <Typography variant="h6" component="h2">
              {editing === null
                ? "宛先・差出人を追加"
                : `${editing + 1}件目を編集`}
            </Typography>
            <TextField
              label="入力種別"
              id="builder-kind"
              select
              slotProps={{ select: { native: true } }}
              value={kind}
              onChange={(event) => {
                setKind(event.target.value as Kind);
                setDraftDirty(true);
              }}
            >
              {kinds.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </TextField>
            {company && field("法人名", "法人名", true)}
            {company && (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                {field("部署名")}
                {field("役職名")}
              </Stack>
            )}
            {person && field("氏名", "氏名", kind !== "法人差出人")}
            {!sender && field("敬称", "敬称（任意）")}
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                label="郵便番号"
                required
                fullWidth
                slotProps={{ htmlInput: { inputMode: "numeric" } }}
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
              <Button
                variant="outlined"
                startIcon={<Search />}
                sx={{ flexShrink: 0 }}
                onClick={() => void lookup()}
              >
                住所検索
              </Button>
            </Stack>
            {lookupStatus && (
              <Typography variant="body2" color="text.secondary" role="status">
                {lookupStatus}
              </Typography>
            )}
            {date && (
              <Typography variant="caption" color="text.secondary">
                日本郵便 全国の住所の郵便番号データ（{date}更新）
              </Typography>
            )}
            {options.length > 0 && wholeAddress && (
              <Box component="ul" sx={{ pl: 3 }}>
                {options.map((option) => (
                  <li key={option.join("|")}>{option.join("")}</li>
                ))}
              </Box>
            )}
            {options.length > 0 && !wholeAddress && (
              <TextField
                label="住所候補"
                id="builder-candidate"
                select
                slotProps={{
                  select: { native: true },
                  inputLabel: { shrink: true },
                }}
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
              </TextField>
            )}
            {wholeAddress ? (
              field("住所1", "住所1（都道府県から番地まで）", true)
            ) : (
              <>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  {["都道府県", "市区町村"].map((label, index) => (
                    <TextField
                      key={label}
                      label={label}
                      required
                      fullWidth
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
                  ))}
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="町域"
                    fullWidth
                    value={address[2]}
                    onChange={(event) => {
                      const value = event.target.value;
                      setAddress((current) => [current[0], current[1], value]);
                      setDraftDirty(true);
                    }}
                  />
                  <TextField
                    label="番地"
                    fullWidth
                    value={number}
                    onChange={(event) => {
                      setNumber(event.target.value);
                      setDraftDirty(true);
                    }}
                  />
                </Stack>
              </>
            )}
            {field("住所2", "建物名・部屋番号")}
            {messages.length > 0 && (
              <Alert severity="error">
                <Box component="ul" sx={{ m: 0, pl: 2 }}>
                  {messages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </Box>
              </Alert>
            )}
            <Stack direction="row" flexWrap="wrap" gap={1}>
              <Button
                variant="contained"
                type="submit"
                startIcon={editing === null ? <Add /> : undefined}
              >
                {editing === null ? "一覧に追加" : "変更を反映"}
              </Button>
              {(editing !== null || draftDirty) && (
                <Button onClick={() => discardDraft(() => openRow())}>
                  入力を取り消す
                </Button>
              )}
            </Stack>
          </Stack>
        </Paper>
        <Paper
          component="section"
          variant="outlined"
          sx={{ p: { xs: 2, sm: 3 } }}
        >
          <Stack spacing={2}>
            <Typography variant="h6" component="h2">
              宛名一覧（{rows.length}件）
            </Typography>
            <Button
              component="label"
              variant="outlined"
              startIcon={<UploadFile />}
              sx={{
                alignSelf: "flex-start",
                "&:has(input:focus-visible)": {
                  outline: "2px solid",
                  outlineOffset: 2,
                },
              }}
            >
              既存CSVを読み込む
              <Box
                component="input"
                type="file"
                accept=".csv,text/csv"
                sx={{
                  position: "absolute",
                  width: "1px",
                  height: "1px",
                  overflow: "hidden",
                  clipPath: "inset(50%)",
                }}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (!file) return;
                  const loadFile = () => void importRows(file);
                  if (draftDirty || savedDirty) {
                    confirmAction(
                      "保存していない変更を破棄しますか？",
                      "破棄して読み込む",
                      loadFile,
                      true,
                    );
                  } else loadFile();
                }}
              />
            </Button>
            {rows.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                フォームから追加するか、既存CSVを読み込んでください。
              </Typography>
            ) : (
              <Stack
                component="ol"
                spacing={1}
                sx={{ m: 0, p: 0, listStyle: "none" }}
              >
                {rows.map((row, index) => (
                  <Paper
                    component="li"
                    variant="outlined"
                    key={index}
                    sx={{ p: 2, overflowWrap: "anywhere" }}
                  >
                    <Typography component="strong" fontWeight={700}>
                      {summary(row) || "名前未入力"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {[row.郵便番号, row.住所1, row.住所2]
                        .filter(Boolean)
                        .join(" ")}
                    </Typography>
                    {duplicates[index] && (
                      <Typography variant="body2" color="warning.main">
                        同じ宛名が一覧にあります。
                      </Typography>
                    )}
                    {invalid[index].map((message) => (
                      <Typography
                        variant="body2"
                        color="error.main"
                        key={message}
                      >
                        {message}
                      </Typography>
                    ))}
                    <Stack direction="row" flexWrap="wrap" gap={0.5} mt={1}>
                      <Button onClick={() => edit(index)}>編集</Button>
                      <Button onClick={() => updateRows([...rows, { ...row }])}>
                        複製
                      </Button>
                      <IconButton
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                        aria-label={`${index + 1}件目を上へ`}
                      >
                        <ArrowUpward />
                      </IconButton>
                      <IconButton
                        disabled={index === rows.length - 1}
                        onClick={() => move(index, 1)}
                        aria-label={`${index + 1}件目を下へ`}
                      >
                        <ArrowDownward />
                      </IconButton>
                      <Button color="error" onClick={() => remove(index)}>
                        削除
                      </Button>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
            <Stack direction="row" flexWrap="wrap" gap={1}>
              <Button
                variant="contained"
                startIcon={<Download />}
                disabled={
                  !rows.length || invalid.some((issues) => issues.length)
                }
                onClick={() => {
                  const download = () => {
                    exportCsv(rows);
                    setSavedDirty(false);
                  };
                  if (draftDirty) {
                    confirmAction(
                      "編集中の内容はCSVに含まれません。一覧をダウンロードしますか？",
                      "ダウンロードする",
                      download,
                    );
                  } else download();
                }}
              >
                CSVをダウンロード
              </Button>
              <Button
                color="error"
                disabled={!rows.length && !draftDirty}
                onClick={() => {
                  confirmAction(
                    "一覧と入力中の内容をすべて消去しますか？",
                    "消去する",
                    () => {
                      inputId.current++;
                      setRows([]);
                      setSavedDirty(false);
                      openRow();
                    },
                    true,
                  );
                }}
              >
                全消去
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
      <Dialog
        open={confirmation !== null}
        onClose={() => setConfirmation(null)}
        aria-labelledby="builder-confirm-title"
        aria-describedby="builder-confirm-description"
      >
        <DialogTitle id="builder-confirm-title">確認</DialogTitle>
        <DialogContent>
          <DialogContentText id="builder-confirm-description">
            {confirmation?.message}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={() => setConfirmation(null)}>
            キャンセル
          </Button>
          <Button
            variant="contained"
            color={confirmation?.destructive ? "error" : "primary"}
            onClick={() => {
              setConfirmation(null);
              confirmation?.action();
            }}
          >
            {confirmation?.label}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
