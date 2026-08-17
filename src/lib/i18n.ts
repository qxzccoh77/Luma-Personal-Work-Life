export const languages = [
  ['en', 'English'], ['zh-TW', '繁體中文'], ['zh-CN', '简体中文'], ['hi', 'हिन्दी'],
  ['vi', 'Tiếng Việt'], ['ja', '日本語'], ['ko', '한국어'], ['es', 'Español'], ['fr', 'Français'],
] as const
export type Language = typeof languages[number][0]
type Keys = 'home'|'plan'|'media'|'development'|'consulting'|'fitness'|'diet'|'entertainment'|'settings'|'saved'|'saving'|'chooseFolder'|'localWorkspace'|'today'|'language'
const english: Record<Keys,string> = { home:'Home',plan:'Daily Plan',media:'Self-Media',development:'Development',consulting:'Consulting',fitness:'Fitness',diet:'Diet',entertainment:'Gaming & Entertainment',settings:'Data & Settings',saved:'Saved locally',saving:'Saving…',chooseFolder:'Choose data folder',localWorkspace:'Local-only personal workspace',today:'Your day, in focus',language:'Language' }
const translations: Partial<Record<Language,Partial<Record<Keys,string>>>> = {
  'zh-TW':{home:'首頁',plan:'每日計畫',media:'自媒體',development:'開發工作',consulting:'顧問工作',fitness:'健身',diet:'飲食',entertainment:'遊戲與娛樂',settings:'資料與設定',saved:'已儲存到本機',saving:'儲存中…',chooseFolder:'選擇資料夾',localWorkspace:'僅限本機的個人工作區',today:'專注於今天',language:'語言'},
  'zh-CN':{home:'首页',plan:'每日计划',media:'自媒体',development:'开发工作',consulting:'咨询工作',fitness:'健身',diet:'饮食',entertainment:'游戏与娱乐',settings:'数据与设置',saved:'已保存到本机',saving:'保存中…',chooseFolder:'选择数据文件夹',localWorkspace:'仅限本机的个人工作区',today:'专注今天',language:'语言'},
  hi:{home:'होम',plan:'दैनिक योजना',media:'स्व-मीडिया',development:'विकास कार्य',consulting:'परामर्श',fitness:'फिटनेस',diet:'आहार',entertainment:'गेम और मनोरंजन',settings:'डेटा और सेटिंग्स',saved:'स्थानीय रूप से सहेजा गया',saving:'सहेजा जा रहा है…',chooseFolder:'डेटा फ़ोल्डर चुनें',localWorkspace:'केवल स्थानीय निजी कार्यस्थान',today:'आज पर ध्यान दें',language:'भाषा'},
  vi:{home:'Trang chủ',plan:'Kế hoạch hằng ngày',media:'Nội dung cá nhân',development:'Phát triển',consulting:'Tư vấn',fitness:'Thể chất',diet:'Dinh dưỡng',entertainment:'Giải trí',settings:'Dữ liệu & cài đặt',saved:'Đã lưu cục bộ',saving:'Đang lưu…',chooseFolder:'Chọn thư mục dữ liệu',localWorkspace:'Không gian làm việc chỉ trên máy',today:'Tập trung hôm nay',language:'Ngôn ngữ'},
  ja:{home:'ホーム',plan:'デイリープラン',media:'セルフメディア',development:'開発',consulting:'コンサルティング',fitness:'フィットネス',diet:'食事',entertainment:'ゲームとエンタメ',settings:'データと設定',saved:'ローカルに保存済み',saving:'保存中…',chooseFolder:'データフォルダを選択',localWorkspace:'ローカル専用ワークスペース',today:'今日に集中',language:'言語'},
  ko:{home:'홈',plan:'일일 계획',media:'셀프 미디어',development:'개발',consulting:'컨설팅',fitness:'운동',diet:'식단',entertainment:'게임 및 엔터테인먼트',settings:'데이터 및 설정',saved:'로컬에 저장됨',saving:'저장 중…',chooseFolder:'데이터 폴더 선택',localWorkspace:'로컬 전용 작업 공간',today:'오늘에 집중',language:'언어'},
  es:{home:'Inicio',plan:'Plan diario',media:'Automedios',development:'Desarrollo',consulting:'Consultoría',fitness:'Fitness',diet:'Dieta',entertainment:'Juegos y ocio',settings:'Datos y ajustes',saved:'Guardado localmente',saving:'Guardando…',chooseFolder:'Elegir carpeta de datos',localWorkspace:'Espacio local personal',today:'Tu día, en foco',language:'Idioma'},
  fr:{home:'Accueil',plan:'Plan quotidien',media:'Média personnel',development:'Développement',consulting:'Conseil',fitness:'Fitness',diet:'Alimentation',entertainment:'Jeux et loisirs',settings:'Données et réglages',saved:'Enregistré localement',saving:'Enregistrement…',chooseFolder:'Choisir le dossier de données',localWorkspace:'Espace personnel local',today:'Votre journée, en focus',language:'Langue'},
}
export const t = (language: Language, key: Keys) => translations[language]?.[key] ?? english[key]

