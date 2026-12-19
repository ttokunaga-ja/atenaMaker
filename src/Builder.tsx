import type { AddressBook } from "./useAddressBook";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  empty,
  personName,
  errors,
  exportCsv,
  hasHonorific,
  normalizeZip,
  displayZip,
  normalizeAddress,
  readCsv,
  type Row,
} from "./csv";
import {
  suggestPostalCodes,
  findAddresses,
  loadPostalDictionary,
  type Address,
} from "./postal";
import {
  Alert,
  Autocomplete,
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
  ToggleButton,
  ToggleButtonGroup,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import DragIndicator from "@mui/icons-material/DragIndicator";
import Keyboard from "@mui/icons-material/Keyboard";
import { postalDigits, usePostalEditor } from "./usePostalEditor";
import Add from "@mui/icons-material/Add";
import Edit from "@mui/icons-material/Edit";
import MoreVert from "@mui/icons-material/MoreVert";
import Download from "@mui/icons-material/Download";
import Search from "@mui/icons-material/Search";
import UploadFile from "@mui/icons-material/UploadFile";

const kinds = ["個人", "法人", "法人担当者"] as const;
type Kind = (typeof kinds)[number];
const blankAddress: Address = ["", "", ""];

function kindOf(row: Row): Kind {
  if (!row.法人名) return "個人";
  return row.姓 ? "法人担当者" : "法人";
}

function cleanPostal(input: HTMLInputElement) {
  const raw = input.value;
  const caret = input.selectionStart ?? raw.length;
  // Keep the digits after the caret when inserting into a full postal code.
  const suffix = postalDigits(raw.slice(caret)).slice(0, 7);
  const prefix = postalDigits(raw.slice(0, caret)).slice(0, 7 - suffix.length);
  const value = prefix + suffix;
  if (raw !== value) {
    input.value = value;
    input.setSelectionRange(prefix.length, prefix.length);
  }
  return value;
}

function cleanInput(input: HTMLInputElement) {
  const raw = input.value,
    value = normalizeAddress(raw);
  if (raw !== value) {
    const caret = normalizeAddress(
      raw.slice(0, input.selectionStart ?? raw.length),
    ).length;
    input.value = value;
    input.setSelectionRange(caret, caret);
  }
  return value;
}

export default function Builder({
  book,
  active,
  print,
}: {
  book: AddressBook;
  active: boolean;
  print: () => void;
}) {
  const { rows, savedDirty, setSavedDirty, draftDirty, setDraftDirty } = book;
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState(empty);
  const [actions, setActions] = useState<{
    index: number;
    anchor: HTMLElement;
  }>();
  const [kind, setKind] = useState<Kind>("個人");
  const [wholeAddress, setWholeAddress] = useState(false);
  const [address, setAddress] = useState<Address>(blankAddress);
  const [number, setNumber] = useState("");

  const [importError, setImportError] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<
    ReturnType<typeof suggestPostalCodes>
  >([]);
  const [options, setOptions] = useState<Address[]>([]);
  const [lookupStatus, setLookupStatus] = useState("");
  const [confirmation, setConfirmation] = useState<{
    message: string;
    label: string;
    action: () => void;
    destructive: boolean;
  } | null>(null);
  const searchId = useRef(0);
  const confirmedZip = useRef("");
  const importId = useRef(0);
  const [postalOpen, setPostalOpen] = useState(false);
  const editor = usePostalEditor((value) => {
    setPostalOpen(value.length > 0 && value.length < 7);
    updatePostal(value, true);
  });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(
    () => () => {
      importId.current++;
      searchId.current++;
    },
    [active],
  );

  const company = kind.startsWith("法人");
  const person = kind !== "法人";
  const showTitle =
    company &&
    (person ||
      (editing !== null && !!rows[editing]?.役職名 && !rows[editing]?.姓));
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

  function markDraftChanged() {
    importId.current++;
    setDraftDirty(true);
  }

  function editAddress(index: number, value: string) {
    clearSearch();
    setAddress((current) => {
      const next: Address = [...current];
      next[index] = value;
      return next;
    });
    markDraftChanged();
  }

  function clearSearch() {
    searchId.current++;
    setSuggestions([]);
    setOptions([]);
    setLookupStatus("");
  }

  function openRow(row: Row = empty(), index: number | null = null) {
    importId.current++;
    clearSearch();
    setEditing(index);
    editor.reset();
    setPostalOpen(false);
    confirmedZip.current = row.郵便番号;
    setDraft({
      ...row,
      住所1: normalizeAddress(row.住所1),
      住所2: normalizeAddress(row.住所2),
    });
    setKind(kindOf(row));
    setWholeAddress(index !== null);
    setAddress(blankAddress);
    setNumber("");
    setDraftDirty(false);
    setMessages([]);
    setImportError("");
  }

  function edit(index: number) {
    discardDraft(() => {
      openRow(rows[index], index);
      formRef.current?.scrollIntoView({ block: "start" });
    });
  }

  function updateRows(updated: Row[], edited: number | null = null) {
    importId.current++;
    book.update(updated, edited);
  }

  function applyAddress(candidate: Address) {
    setAddress([
      normalizeAddress(candidate[0]),
      normalizeAddress(candidate[1]),
      normalizeAddress(candidate[2]),
    ]);
    markDraftChanged();
  }

  async function lookup(zip = normalizeZip(draft.郵便番号)) {
    if (!/^\d{7}$/.test(zip)) {
      setLookupStatus("郵便番号を7桁で入力してください。");
      return;
    }
    const request = ++searchId.current;
    setOptions([]);
    setLookupStatus("住所を検索中…");
    try {
      const dictionary = await loadPostalDictionary();
      if (request !== searchId.current) return;
      setLookupStatus("");
      const candidates = findAddresses(dictionary, zip);
      if (candidates.length === 0) {
        setLookupStatus("該当する住所がありません。住所を手入力してください。");
      } else if (candidates.length === 1 && !wholeAddress) {
        applyAddress(candidates[0]);
      } else {
        setOptions(candidates);
      }
    } catch {
      if (request === searchId.current)
        setLookupStatus(
          "住所検索に失敗しました。再検索するか、手入力してください。",
        );
    }
  }

  async function importRows(file: File) {
    setImportError("");
    const request = ++importId.current;
    clearSearch();
    try {
      const imported = await readCsv(file);
      if (request !== importId.current) return;
      book.replace(imported, file.name);
    } catch (error) {
      if (request === importId.current)
        setImportError(
          error instanceof Error
            ? error.message
            : "CSVを読み込めませんでした。",
        );
    }
  }

  function saveRow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const row = {
      ...draft,
      住所1: wholeAddress
        ? draft.住所1.trim()
        : [...address, number].map((part) => part.trim()).join(""),
      法人名: company ? draft.法人名.trim() : "",
      部署名: company ? draft.部署名.trim() : "",
      役職名: showTitle ? draft.役職名.trim() : "",
      姓: person ? draft.姓.trim() : "",
      名: person ? draft.名.trim() : "",
      敬称: draft.敬称.trim(),
    };
    const problems = errors(row);
    if (!wholeAddress && (!address[0].trim() || !address[1].trim()))
      problems.push("都道府県と市区町村を入力してください。");
    if (company && !row.法人名) problems.push("法人名を入力してください。");
    if (person && row.法人名 && !row.姓 && !row.名)
      problems.push("姓を入力してください。");
    setMessages(problems);
    if (problems.length) return;
    updateRows(
      editing === null
        ? [...rows, row]
        : rows.map((item, index) => (index === editing ? row : item)),
      editing,
    );
    openRow();
  }

  function move(index: number, offset: number) {
    const other = index + offset;
    if (!offset || other < 0 || other >= rows.length) return;
    const updated = [...rows];
    updated.splice(other, 0, ...updated.splice(index, 1));
    if (editing !== null) setEditing(updated.indexOf(rows[editing]));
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

  const composing = useRef(false);
  async function suggest(prefix: string) {
    const request = searchId.current;
    try {
      const dictionary = await loadPostalDictionary();
      if (request === searchId.current)
        setSuggestions(suggestPostalCodes(dictionary, prefix));
    } catch {
      // Suggestions are optional. The full postcode lookup reports failures and allows retry.
    }
  }

  function updatePostal(value: string, confirmed: boolean) {
    if (value !== draft.郵便番号)
      setDraft((current) => ({ ...current, 郵便番号: value }));
    if (confirmed && value === confirmedZip.current) return;
    if (confirmed) confirmedZip.current = value;
    markDraftChanged();
    clearSearch();
    if (!confirmed) return;
    if (/^\d{7}$/.test(value)) void lookup(value);
    else if (value) void suggest(value);
  }

  function addressInput(
    update: (value: string, confirmed: boolean) => void,
    clean = cleanInput,
  ) {
    return {
      onCompositionStart: () => {
        composing.current = true;
      },
      onCompositionEnd: (event: React.CompositionEvent<HTMLElement>) => {
        composing.current = false;
        update(clean(event.target as HTMLInputElement), true);
      },
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const input = event.target as HTMLInputElement;
        update(
          composing.current ? input.value : clean(input),
          !composing.current,
        );
      },
    };
  }
  function field(key: keyof Row, label: string = key, required = false) {
    const update = (value: string) => {
      setDraft((current) => ({ ...current, [key]: value }));
      markDraftChanged();
    };
    return (
      <TextField
        key={key}
        label={label}
        value={draft[key]}
        placeholder={key === "敬称" ? "自動" : undefined}
        required={required}
        fullWidth
        {...(key === "住所1" || key === "住所2"
          ? addressInput(update)
          : {
              onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                update(e.target.value),
            })}
      />
    );
  }

  if (!active) return null;
  const seen = new Set<string>();
  const duplicates = rows.map((row) => {
    const key = JSON.stringify(
      [
        normalizeZip(row.郵便番号),
        row.住所1,
        row.住所2,
        row.法人名,
        row.部署名,
        row.役職名,
        row.姓,
        row.名,
      ].map((part) => part.trim()),
    );
    const duplicate = seen.has(key);
    seen.add(key);
    return duplicate;
  });
  const invalid = rows.map(errors);

  return (
    <>
      <Typography
        component="h1"
        sx={{
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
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
          gap: { xs: 2, md: 3 },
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
            <Typography variant="h6" component="h2" align="center">
              {editing === null ? "住所を追加" : `${editing + 1}件目を編集`}
            </Typography>
            <ToggleButtonGroup
              aria-label="入力種別"
              fullWidth
              sx={{
                alignSelf: "center",
                maxWidth: 480,
                "& .MuiToggleButton-root": {
                  flex: "1 1 0",
                  minWidth: 0,
                  px: 0.5,
                  height: 48,
                  whiteSpace: "nowrap",
                },
              }}
              color="primary"
              value={kind}
              exclusive
              onChange={(_, value: Kind | null) => {
                if (value === null) return;
                setKind(value);
                markDraftChanged();
              }}
            >
              {kinds.map((option) => (
                <ToggleButton key={option} value={option}>
                  {option}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Stack direction="row" spacing={1} alignItems="center">
              <Autocomplete
                freeSolo
                fullWidth
                openOnFocus
                open={postalOpen}
                onOpen={() => setPostalOpen(true)}
                onClose={() => setPostalOpen(false)}
                disableClearable
                sx={{ minWidth: 0 }}
                options={suggestions}
                inputValue={draft.郵便番号}
                filterOptions={(items) => items}
                getOptionLabel={(item) =>
                  typeof item === "string" ? item : item.code
                }
                onChange={(_, item, reason) => {
                  if (reason === "selectOption" && typeof item !== "string")
                    editor.select(item.code);
                }}
                renderOption={({ key, ...props }, item) => (
                  <Box
                    key={key}
                    component="li"
                    {...props}
                    sx={{
                      flexDirection: "column",
                      alignItems: "flex-start !important",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <strong>{displayZip(item.code)}</strong>
                    <Typography variant="body2" color="text.secondary">
                      {item.address}
                    </Typography>
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="郵便番号"
                    inputRef={editor.inputRef}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: !editor.touch && (
                        <IconButton
                          size="small"
                          title={
                            editor.direct
                              ? "通常入力に切り替え"
                              : "数字キー入力に切り替え"
                          }
                          onClick={editor.toggle}
                        >
                          <Keyboard fontSize="small" />
                        </IconButton>
                      ),
                    }}
                    required
                    type="text"
                    inputProps={{
                      ...params.inputProps,
                      ...editor.handlers,
                      inputMode: editor.direct ? "none" : "numeric",
                      pattern: "[0-9]{7}",
                      autoComplete: "off",
                      autoCorrect: "off",
                      autoCapitalize: "none",
                      spellCheck: false,
                    }}
                    placeholder="1000001"
                    {...(editor.direct
                      ? {}
                      : addressInput(updatePostal, cleanPostal))}
                  />
                )}
              />
              <Button
                variant="outlined"
                startIcon={<Search />}
                aria-label="住所検索"
                sx={{
                  flexShrink: 0,
                  minWidth: 44,
                  "@media (max-width:400px)": {
                    px: 1,
                    "& .MuiButton-startIcon": { m: 0 },
                  },
                }}
                onClick={() => void lookup()}
              >
                <Box
                  component="span"
                  sx={{ "@media (max-width:400px)": { display: "none" } }}
                >
                  住所検索
                </Box>
              </Button>
            </Stack>
            {lookupStatus && (
              <Typography variant="body2" color="text.secondary" role="status">
                {lookupStatus}
              </Typography>
            )}
            {options.length > 0 && wholeAddress && (
              <Box>
                <Typography variant="body2">住所候補</Typography>
                <Box component="ul" sx={{ pl: 3, my: 0 }}>
                  {options.map((option) => (
                    <li key={option.join("|")}>{option.join("")}</li>
                  ))}
                </Box>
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
                      {...addressInput((value) => editAddress(index, value))}
                    />
                  ))}
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="町域"
                    fullWidth
                    value={address[2]}
                    {...addressInput((value) => editAddress(2, value))}
                  />
                  <TextField
                    label="番地"
                    fullWidth
                    value={number}
                    {...addressInput((value) => {
                      setNumber(value);
                      markDraftChanged();
                    })}
                  />
                </Stack>
              </>
            )}
            {field("住所2", "建物名・部屋番号")}
            {company && field("法人名", "法人名", true)}
            {company && (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                {field("部署名")}
                {showTitle && field("役職名")}
              </Stack>
            )}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              {person && field("姓", "姓", true)}
              {person && field("名", "名")}
              {field("敬称", "敬称（任意）")}
            </Stack>
            {hasHonorific(draft) && (
              <Alert severity="warning">
                敬称は名前から外し、敬称欄に入力してください。
              </Alert>
            )}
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
          aria-labelledby="address-list-title"
          variant="outlined"
          sx={{ p: { xs: 2, sm: 3 } }}
        >
          <Stack spacing={2}>
            <Typography
              variant="h6"
              component="h2"
              align="center"
              id="address-list-title"
            >
              登録一覧（{rows.length}件）
            </Typography>
            <Box
              sx={{
                width: "100%",
                maxWidth: 480,
                alignSelf: "center",
                display: "grid",
                gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                gap: 1.5,
                "& .MuiButton-root": {
                  height: 48,
                  px: 1,
                  whiteSpace: "nowrap",
                },
              }}
            >
              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFile />}
                sx={{
                  "&:has(input:focus-visible)": {
                    outline: "2px solid",
                    outlineOffset: 2,
                  },
                }}
              >
                CSVを開く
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
              <Button
                variant="outlined"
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
                CSVを保存
              </Button>
              <Button
                variant="contained"
                sx={{ gridColumn: "1 / -1" }}
                onClick={print}
                disabled={!rows.length}
              >
                宛名PDFを作成
              </Button>
            </Box>
            {!rows.length && (
              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={() => {
                  formRef.current?.scrollIntoView({ block: "start" });
                  editor.inputRef.current?.focus({ preventScroll: true });
                }}
              >
                住所を追加
              </Button>
            )}
            {importError && (
              <Alert severity="error" onClose={() => setImportError("")}>
                {importError}
              </Alert>
            )}
            {rows.length > 0 && (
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
                    sx={{
                      position: "relative",
                      p: 2,
                      pl: rows.length > 1 ? 5.5 : 2,
                      pr: 13,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {rows.length > 1 && (
                      <SortHandle index={index} move={move} />
                    )}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          lg: "minmax(0, 1fr) minmax(0, 1.4fr)",
                        },
                        gap: { xs: 0.5, lg: 2 },
                      }}
                    >
                      <Box>
                        <Typography component="strong" fontWeight={700}>
                          {personName(row) || row.法人名 || "名前未入力"}
                        </Typography>
                        {row.姓 && row.法人名 && (
                          <Typography variant="body2">{row.法人名}</Typography>
                        )}
                        {(row.部署名 || row.役職名) && (
                          <Typography variant="body2" color="text.secondary">
                            {[row.部署名, row.役職名].filter(Boolean).join(" ")}
                          </Typography>
                        )}
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {displayZip(row.郵便番号)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {row.住所1}
                        </Typography>
                        {row.住所2 && (
                          <Typography variant="body2" color="text.secondary">
                            {row.住所2}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    {duplicates[index] && (
                      <Typography variant="body2" color="warning.main">
                        同じ住所データが一覧にあります。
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
                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ position: "absolute", top: 6, right: 6 }}
                    >
                      <IconButton aria-label="編集" onClick={() => edit(index)}>
                        <Edit />
                      </IconButton>
                      <IconButton
                        aria-label="その他の操作"
                        onClick={(event) =>
                          setActions({ index, anchor: event.currentTarget })
                        }
                      >
                        <MoreVert />
                      </IconButton>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
            {(rows.length > 0 || draftDirty) && (
              <Stack direction="row" flexWrap="wrap" gap={1}>
                <Button
                  color="error"
                  onClick={() => {
                    confirmAction(
                      "一覧と入力中の内容をすべて消去しますか？",
                      "消去する",
                      () => {
                        book.replace([], "");
                      },
                      true,
                    );
                  }}
                >
                  全消去
                </Button>
              </Stack>
            )}
          </Stack>
        </Paper>
      </Box>
      <Menu
        anchorEl={actions?.anchor}
        open={Boolean(actions)}
        onClose={() => setActions(undefined)}
      >
        {actions && [
          <MenuItem
            key="copy"
            onClick={() => {
              updateRows([...rows, { ...rows[actions.index] }]);
              setActions(undefined);
            }}
          >
            複製
          </MenuItem>,
          <MenuItem
            key="up"
            disabled={actions.index === 0}
            onClick={() => {
              move(actions.index, -1);
              setActions(undefined);
            }}
          >
            上へ移動
          </MenuItem>,
          <MenuItem
            key="down"
            disabled={actions.index === rows.length - 1}
            onClick={() => {
              move(actions.index, 1);
              setActions(undefined);
            }}
          >
            下へ移動
          </MenuItem>,
          <MenuItem
            key="delete"
            onClick={() => {
              remove(actions.index);
              setActions(undefined);
            }}
            sx={{ color: "error.main" }}
          >
            削除
          </MenuItem>,
        ]}
      </Menu>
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

function SortHandle({
  index,
  move,
}: {
  index: number;
  move: (index: number, offset: number) => void;
}) {
  const drag = useRef<{
    y: number;
    paint: (y: number) => void;
    finish: (apply: boolean) => void;
  } | null>(null);
  useEffect(() => () => drag.current?.finish(false), []);
  return (
    <IconButton
      aria-label={`${index + 1}件目を並べ替え`}
      aria-keyshortcuts="ArrowUp ArrowDown"
      sx={{
        position: "absolute",
        left: 0,
        top: 6,
        width: 44,
        height: 44,
        cursor: "grab",
        touchAction: "none",
        userSelect: "none",
        "&:active": { cursor: "grabbing" },
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") drag.current?.finish(false);
        if (drag.current || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
        e.preventDefault();
        const offset = e.key === "ArrowUp" ? -1 : 1;
        const next = e.currentTarget.closest("ol")?.children[index + offset];
        if (next) {
          move(index, offset);
          next.querySelector("button")?.focus();
        }
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || drag.current) return;
        const handle = e.currentTarget;
        const list = handle.closest("ol")!;
        const cards = Array.from(list.children) as HTMLElement[];
        const source = cards[index];
        const start = e.clientY + window.scrollY;
        const bounds = cards.map((card) => card.getBoundingClientRect());
        const initialScroll = window.scrollY;
        const min = bounds[0].top - bounds[index].top;
        const max = bounds[bounds.length - 1].bottom - bounds[index].bottom;
        let target = index;
        let frame = 0;
        function paint(y: number) {
          const delta = Math.max(
            min,
            Math.min(max, y + window.scrollY - start),
          );
          const position = y + window.scrollY - initialScroll;
          cards[target].style.boxShadow = "";
          target = index;
          bounds.forEach((rect, i) => {
            if (i < index && position < rect.bottom)
              target = Math.min(target, i);
            if (i > index && position > rect.top) target = i;
          });
          if (target !== index)
            cards[target].style.boxShadow =
              `0 ${target > index ? 4 : -4}px 0 ${getComputedStyle(handle).color}`;
          source.style.transform = `translateY(${delta}px)`;
        }
        function scroll() {
          if (!drag.current) return;
          const y = drag.current.y;
          const speed = y < 80 ? -10 : y > window.innerHeight - 60 ? 10 : 0;
          if (speed) {
            window.scrollBy(0, speed);
            paint(y);
          }
          frame = requestAnimationFrame(scroll);
        }
        handle.setPointerCapture(e.pointerId);
        source.style.zIndex = "1";
        source.style.opacity = "0.7";
        drag.current = {
          paint,
          y: e.clientY,
          finish(apply) {
            cancelAnimationFrame(frame);
            cards[target].style.boxShadow = "";
            source.style.transform = "";
            source.style.zIndex = "";
            source.style.opacity = "";
            drag.current = null;
            if (apply) move(index, target - index);
          },
        };
        frame = requestAnimationFrame(scroll);
      }}
      onPointerMove={(e) => {
        if (drag.current && e.isPrimary) {
          drag.current.y = e.clientY;
          drag.current.paint(e.clientY);
        }
      }}
      onPointerUp={() => drag.current?.finish(true)}
      onLostPointerCapture={() => drag.current?.finish(false)}
      onPointerCancel={() => drag.current?.finish(false)}
    >
      <DragIndicator />
    </IconButton>
  );
}
