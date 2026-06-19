var ELS = ELS || {};

ELS.VERSION = '0.1.0';

ELS.SHEETS = {
  README: 'README',
  SETTINGS: '設定',
  PRINT_SETTINGS: '印刷',
  SENDER: '個人_差出人_裏面',
  SENDER_ORG: '法人_差出人_裏面',
  PERSONAL: '個人_宛名_様_表面',
  ORG: '法人_宛名_御中_表面',
  ORG_PERSON: '法人_宛名_様_表面',
  LOG: 'ログ',
  ADDRESS_LOG: 'ログ',
  JOBS: 'ログ',
  CONSTANTS: '非表示_定数'
};

ELS.HEADERS = {
  SETTINGS: ['区分', 'key', 'value', '説明', '封筒', '用途', '封筒サイズ'],
  PRINT_SETTINGS: ['項目', '選択', '説明'],
  SENDER: ['使用', '氏名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名・部屋番号', '電話番号', '備考'],
  SENDER_ORG: ['使用', '法人名・団体名', '部署名', '役職名', '担当者名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
  PERSONAL: ['出力', '氏名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名・部屋番号', 'ステータス', 'メモ'],
  ORG: ['出力', '法人名・団体名', '部署名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
  ORG_PERSON: ['出力', '法人名・団体名', '部署名', '役職名', '担当者名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
  ADDRESS_LOG: ['実行日時', '対象シート', '行番号', '郵便番号', '結果', '候補数', 'メッセージ'],
  JOBS: ['jobId', '対象', '宛先種別', 'templateId', 'テンプレート選択', 'ステータス', 'PDF_URL', '作成日時', '実行日時', 'メモ'],
  LOG: ['ログ種別', '実行日時', '対象シート', '行番号', '郵便番号', '結果', '候補数', 'メッセージ', 'jobId', '対象', '宛先種別', 'templateId', 'テンプレート選択', 'ステータス', 'PDF_URL', '作成日時', 'メモ'],
  CONSTANTS: ['key', 'value', '説明']
};

ELS.PERSONAL_COLUMN_WIDTHS = {
  '出力': 50,
  '氏名': 100,
  '郵便番号': 100,
  '都道府県': 100,
  '市区町村': 100,
  '町域': 100,
  '番地以降': 150,
  '建物名・部屋番号': 200,
  'ステータス': 100,
  'メモ': 200
};

ELS.DEFAULT_SETTINGS = [
  ['rootFolderId', '', 'EnvelopeLabelSystem の Drive ルートフォルダ ID'],
  ['outputRootFolderId', '', 'PDF 出力ルートフォルダ ID'],
  ['useCache', 'TRUE', 'API 結果を CacheService に保存する'],
  ['defaultFont', 'Noto Serif JP', '印刷用フォント'],
  ['pdfPaperSize', 'A4', 'PDF 用紙サイズ'],
  ['debugMode', 'FALSE', '詳細ログを有効化する']
];

ELS.ENVELOPE_SIZE_CHOICES = [
  ['長形3号', 'NAGA3'],
  ['洋形長3号', 'YONAGA3'],
  ['角形2号', 'KAKU2']
];

ELS.TEMPLATE_CHOICES = ELS.ENVELOPE_SIZE_CHOICES;

ELS.PRINT_TARGET_CHOICES = [
  ['個人宛名（個人_宛名_様_表面）', ELS.SHEETS.PERSONAL],
  ['法人宛名（法人_宛名_御中_表面）', ELS.SHEETS.ORG],
  ['法人担当者宛名（法人_宛名_様_表面）', ELS.SHEETS.ORG_PERSON],
  ['個人差出人（個人_差出人_裏面）', ELS.SHEETS.SENDER],
  ['法人差出人（法人_差出人_裏面）', ELS.SHEETS.SENDER_ORG]
];

ELS.LEGACY_SHEET_NAMES = {
  SENDER: ['差出人設定'],
  SENDER_ORG: ['差出人法人'],
  PERSONAL: ['個人_様'],
  ORG: ['法人_御中'],
  ORG_PERSON: ['法人_様'],
  ADDRESS_LOG: ['住所補完ログ'],
  JOBS: ['出力ジョブ']
};

ELS.SHEET_ORDER = [
  ELS.SHEETS.PRINT_SETTINGS,
  ELS.SHEETS.PERSONAL,
  ELS.SHEETS.ORG_PERSON,
  ELS.SHEETS.ORG,
  ELS.SHEETS.SENDER,
  ELS.SHEETS.SENDER_ORG,
  ELS.SHEETS.SETTINGS,
  ELS.SHEETS.LOG
];

ELS.DEFAULT_TEMPLATES = [
  ['FRONT_NAGA3', '長形3号', '表面', '120x235mm', '長形3号封筒 表面 宛名直接印刷'],
  ['BACK_NAGA3', '長形3号', '裏面', '120x235mm', '長形3号封筒 裏面 差出人直接印刷'],
  ['FRONT_YONAGA3', '洋形長3号', '表面', '235x120mm', '洋形長3号封筒 表面 宛名直接印刷'],
  ['BACK_YONAGA3', '洋形長3号', '裏面', '235x120mm', '洋形長3号封筒 裏面 差出人直接印刷'],
  ['FRONT_KAKU2', '角形2号', '表面', '240x332mm', '角形2号封筒 表面 宛名直接印刷'],
  ['BACK_KAKU2', '角形2号', '裏面', '240x332mm', '角形2号封筒 裏面 差出人直接印刷']
];

ELS.JOB_STATUS = {
  PENDING: '未実行',
  RUNNING: '実行中',
  DONE: '完了',
  ERROR: 'エラー'
};

ELS.MANAGED_SHEET_NAMES = [
  ELS.SHEETS.README,
  ELS.SHEETS.SETTINGS,
  ELS.SHEETS.PRINT_SETTINGS,
  ELS.SHEETS.SENDER,
  ELS.SHEETS.SENDER_ORG,
  ELS.SHEETS.PERSONAL,
  ELS.SHEETS.ORG,
  ELS.SHEETS.ORG_PERSON,
  ELS.SHEETS.LOG,
  ELS.SHEETS.CONSTANTS
];

ELS.ADDRESS_STATUS = {
  OK: 'OK',
  NEED_REVIEW: '要確認',
  ERROR: 'エラー'
};

ELS.SCRIPT_PROP = {
  MASTER_SPREADSHEET_ID: 'MASTER_SPREADSHEET_ID'
};

ELS.POSTAL_CODE = {
  ZIPCODA_URL: 'https://zipcoda.net/api/',
  MIZUMOTO_BASE_URL: 'https://mizumotok.github.io/zipcode/api'
};

ELS.MM_TO_PX = 3.78;
