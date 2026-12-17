(() => {
  const languageKey = "ju-tools-language";
  const supportedLanguages = ["ja", "en", "zh"];
  const messages = [
    ["表示言語", "Language", "显示语言"],
    ["設定を開く", "Open settings", "打开设置"],
    ["設定を閉じる", "Close settings", "关闭设置"],
    ["前の月", "Previous month", "上个月"],
    ["次の月", "Next month", "下个月"],
    ["カレンダー", "Calendar", "日历"],
    ["「校時,名称,開始時刻,終了時刻」の列を含むCSVに対応します。校時は normal / short / test または通常校時 / 短縮校時 / テスト校時で指定してください。", "CSV must include the columns: mode, name, start time, end time. Use normal, short, or test for the mode.", "CSV 必须包含以下列：校时、名称、开始时间、结束时间。校时可填写 normal、short 或 test。"],
    ["ju!tools ホーム", "ju!tools Home", "ju!tools 首页"],
    ["メニュー", "Menu", "菜单"],
    ["アプリメニュー", "App menu", "应用菜单"],
    ["サイト情報", "Site information", "网站信息"],
    ["セキュリティメンテナンスのため、現在サイトは一時的に利用できません。ご不便をおかけして申し訳ありません。", "The site is temporarily unavailable due to security maintenance. We apologize for the inconvenience.", "由于安全维护，网站暂时无法使用。给您带来不便，我们深表歉意。"],
    ["メンテナンス中はサービスをご利用いただけません。", "The service is unavailable during maintenance.", "维护期间无法使用此服务。"],
    ["プライバシーポリシー", "Privacy policy", "隐私政策"],
    ["利用規約", "Terms of use", "使用条款"],
    ["校時表とカウントダウン", "Timetable and countdown", "课程表与倒计时"],
    ["ちょっと便利なメモ", "A handy memo", "便捷备忘录"],
    ["予定とリマインダー", "Plans and reminders", "计划与提醒"],
    ["メニューを開く", "Open menu", "打开菜单"],
    ["メニューを閉じる", "Close menu", "关闭菜单"],
    ["ダークモードに切り替え", "Toggle dark mode", "切换深色模式"],
    ["現在の時限", "Current period", "当前课时"],
    ["休み時間中", "Break time", "休息时间"],
    ["授業前 / 休憩中", "Before class / break", "上课前 / 休息中"],
    ["本日の校時", "Today's timetable", "今日课程表"],
    ["読み込み中", "Loading", "正在加载"],
    ["終了まで", "Until end", "距离结束"],
    ["授業終了まで", "Until class ends", "距离课程结束"],
    ["開始まで", "Until start", "距离开始"],
    ["次の授業まで", "Until next class", "距离下节课"],
    ["すべての校時が終了", "All periods are over", "今天的课程已结束"],
    ["お疲れ様でした！", "Great work today!", "今天辛苦了！"],
    ["次の予定はありません", "No upcoming period", "没有下一个课时"],
    ["直近の課題", "Upcoming assignments", "近期作业"],
    ["手入力", "Manual entry", "手动输入"],
    ["メニューから課題を手入力で登録できます。", "Add assignments manually from the menu.", "可从菜单手动添加作业。"],
    ["時刻は端末の現在時刻を使用しています", "Times use your device's current time.", "时间使用设备的当前时间。"],
    ["課題カレンダー", "Assignment calendar", "作业日历"],
    ["課題を手入力で登録できます。", "Add assignments manually.", "可手动添加作业。"],
    ["課題を登録", "Add assignment", "添加作业"],
    ["課題名", "Assignment", "作业名称"],
    ["提出日", "Due date", "截止日期"],
    ["詳細", "Details", "详情"],
    ["ju!countに反映", "Show in ju!count", "同步到 ju!count"],
    ["保存", "Save", "保存"],
    ["設定", "Settings", "设置"],
    ["ダークモード", "Dark mode", "深色模式"],
    ["暗い場所でも見やすい配色にします", "Use a color scheme that's easier to see in the dark.", "使用更适合暗处的配色。"],
    ["校時", "Timetable mode", "课程表模式"],
    ["通常校時", "Regular", "常规"],
    ["短縮校時", "Shortened", "缩短"],
    ["テスト校時", "Exam", "考试"],
    ["時間割の編集・保存", "Edit and save timetable", "编辑并保存课程表"],
    ["時間割を編集", "Edit timetable", "编辑课程表"],
    ["時間割を初期状態に戻す", "Reset timetable to defaults", "将课程表恢复为默认值"],
    ["時間割を初期状態に戻しました。", "Timetable reset to its defaults.", "课程表已恢复为默认值。"],
    ["編集する校時", "Mode to edit", "编辑模式"],
    ["CSVから時間割を追加", "Add timetable from CSV", "从 CSV 添加课程表"],
    ["＋ 時限を追加", "＋ Add period", "＋ 添加课时"],
    ["グループとして保存", "Save as group", "保存为分组"],
    ["保存するグループ名", "Group name", "分组名称"],
    ["保存済みグループ", "Saved groups", "已保存的分组"],
    ["選択してください", "Select a group", "请选择"],
    ["読み込む", "Load", "加载"],
    ["テーマカラー", "Theme color", "主题颜色"],
    ["カスタムカラー（単色）", "Custom solid color", "自定义纯色"],
    ["カスタムカラー", "Custom color", "自定义颜色"],
    ["ブルー", "Blue", "蓝色"],
    ["パープル", "Purple", "紫色"],
    ["オレンジ", "Orange", "橙色"],
    ["ピンク", "Pink", "粉色"],
    ["ティール", "Teal", "蓝绿色"],
    ["グリーン", "Green", "绿色"],
    ["ブラウン", "Brown", "棕色"],
    ["ブルーグレー", "Blue gray", "蓝灰色"],
    ["ローズ", "Rose", "玫瑰色"],
    ["インディゴ", "Indigo", "靛蓝色"],
    ["スレート", "Slate", "石板灰"],
    ["虹色", "Rainbow", "彩虹色"],
    ["虹色アニメーションの設定", "Rainbow animation settings", "彩虹动画设置"],
    ["授業終了のクラッカー", "End-of-class confetti", "下课彩纸"],
    ["授業終了時に表示するクラッカーの量を設定できます。", "Choose how much confetti appears when class ends.", "设置课程结束时显示的彩纸数量。"],
    ["クラッカー設定・プレビュー", "Confetti settings and preview", "彩纸设置与预览"],
    ["本日の校時を表示", "Show today's timetable", "显示今日课程表"],
    ["本日の校時を閉じる", "Hide today's timetable", "隐藏今日课程表"],
    ["虹色アニメーション", "Rainbow animation", "彩虹动画"],
    ["色が一周する時間", "Time for colors to cycle", "颜色循环时间"],
    ["速い", "Fast", "快"],
    ["ゆっくり", "Slow", "慢"],
    ["秒数が小さいほど速く、大きいほどゆっくり動きます。", "Lower values are faster; higher values are slower.", "数值越小速度越快，数值越大速度越慢。"],
    ["色の移動方向", "Color direction", "颜色移动方向"],
    ["左から右", "Left to right", "从左到右"],
    ["右から左", "Right to left", "从右到左"],
    ["虹色の配色", "Rainbow colors", "彩虹配色"],
    ["色を初期配色に戻す", "Reset colors", "恢复默认配色"],
    ["クラッカー設定", "Confetti settings", "彩纸设置"],
    ["今日の校時を選択", "Choose today's timetable", "选择今日课程表"],
    ["使用する校時表を選んでください。あとから設定で変更できます。", "Choose a timetable. You can change it later in Settings.", "请选择课程表，之后可在设置中更改。"],
    ["いつもの時間割", "Regular timetable", "常规课程表"],
    ["短縮された時間割", "Shortened timetable", "缩短课程表"],
    ["テスト期間の時間割", "Exam timetable", "考试课程表"],
    ["校時の初期設定", "Initial timetable setup", "初始课程表设置"],
    ["名称", "Name", "名称"],
    ["開始時刻", "Start time", "开始时间"],
    ["終了時刻", "End time", "结束时间"],
    ["グループ名を入力してください。", "Enter a group name.", "请输入分组名称。"],
    ["課題を保存しました。", "Assignment saved.", "作业已保存。"],
    ["ju!memo - ju!tools", "ju!memo - ju!tools", "ju!memo - ju!tools"],
    ["メモを追加", "Add memo", "添加备忘录"],
    ["メモを整理", "Organize memos", "整理备忘录"],
    ["メモを検索", "Search memos", "搜索备忘录"],
    ["メモを検索...", "Search memos...", "搜索备忘录..."],
    ["タグで絞り込み", "Filter by tag", "按标签筛选"],
    ["すべて", "All", "全部"],
    ["メモの色", "Memo color", "备忘录颜色"],
    ["色を変更", "Change color", "更改颜色"],
    ["メモのタイトル", "Memo title", "备忘录标题"],
    ["メモの内容", "Memo content", "备忘录内容"],
    ["本文の書式", "Text formatting", "正文格式"],
    ["チェックリストを挿入", "Insert checklist item", "插入清单项"],
    ["箇条書きを挿入", "Insert bullet", "插入项目符号"],
    ["番号付きリストを挿入", "Insert numbered item", "插入编号项"],
    ["太字", "Bold", "粗体"],
    ["見出し", "Heading", "标题"],
    ["プレビュー", "Preview", "预览"],
    ["本文を入力すると、ここにプレビューが表示されます。", "Your formatted memo preview will appear here.", "输入正文后，格式预览会显示在这里。"],
    ["ここに書き残す...", "Write something...", "在此记录..."],
    ["タグを追加（例: 学校, アイデア）", "Add tags (e.g. school, ideas)", "添加标签（例如：学校、灵感）"],
    ["タグ", "Tags", "标签"],
    ["削除", "Delete", "删除"],
    ["見つかりませんでした", "No results found", "未找到结果"],
    ["検索条件やタグを変えてみてください。", "Try changing your search or tag.", "请尝试更改搜索条件或标签。"],
    ["まだメモがありません", "No memos yet", "还没有备忘录"],
    ["＋ボタンから最初のメモを作りましょう。", "Use + to create your first memo.", "点击＋创建第一条备忘录。"],
    ["新しいメモ", "New memo", "新备忘录"],
    ["ju!reminder", "ju!reminder", "ju!reminder"],
    ["予定・TODO・宿題をまとめて管理", "Manage plans, todos, and homework together", "统一管理计划、待办事项和作业"],
    ["予定・TODO・宿題", "Plans, todos, and homework", "计划、待办事项和作业"],
    ["種類", "Type", "类型"],
    ["すべて", "All", "全部"],
    ["内容", "Title", "内容"],
    ["日付なし", "No date", "无日期"],
    ["未完了に戻す", "Mark incomplete", "标记为未完成"],
    ["項目はまだありません。追加ボタンから予定・TODO・宿題を登録できます。", "No items yet. Use Add to create a plan, todo, or homework.", "还没有项目。点击添加以创建计划、待办事项或作业。"],
    ["ju!reminder（予定・TODO・宿題）", "ju!reminder (plans, todos, homework)", "ju!reminder（计划、待办事项、作业）"],
    ["予定・リマインダー", "Plans and reminders", "计划与提醒"],
    ["宿題", "Homework", "作业"],
    ["TODO", "TODO", "待办事项"],
    ["移動", "Move", "移动"],
    ["複製", "Duplicate", "复制"],
    ["繰り返し", "Repeat", "重复"],
    ["繰り返さない", "Does not repeat", "不重复"],
    ["毎日", "Every day", "每天"],
    ["毎週", "Every week", "每周"],
    ["毎月", "Every month", "每月"],
    ["作成する回数（初回を含む）", "Number of occurrences (including first)", "重复次数（包含首次）"],
    ["予定を移動・編集", "Move or edit reminder", "移动或编辑提醒"],
    ["予定を複製", "Duplicate reminder", "复制提醒"],
    ["予定を繰り返し作成", "Create recurring reminders", "创建重复提醒"],
    ["変更を保存", "Save changes", "保存更改"],
    ["作成する", "Create", "创建"],
    ["予定を変更しました。", "Reminder updated.", "提醒已更新。"],
    ["予定を複製しました。", "Reminder duplicated.", "提醒已复制。"],
    ["予定が見つかりません。画面を更新してからもう一度お試しください。", "Reminder not found. Refresh the page and try again.", "未找到提醒。请刷新页面后重试。"],
    ["繰り返し間隔を選択してください。", "Select a repeat interval.", "请选择重复间隔。"],
    ["予定を作成しました。", "Reminders created.", "提醒已创建。"],
    ["残り1分の通知", "One-minute notification", "剩余一分钟通知"],
    ["時限の終了1分前にブラウザー通知を表示します。ju!countを開いている間に通知されます。", "Show a browser notification one minute before a period ends. ju!count must be open.", "在课时结束前一分钟显示浏览器通知。需要保持 ju!count 打开。"],
    ["通知を無効化", "Disable notifications", "停用通知"],
    ["残り1分の通知を無効にしました。", "One-minute notifications disabled.", "剩余一分钟通知已停用。"],
    ["残り1分の通知を有効にしました。", "One-minute notifications enabled.", "剩余一分钟通知已启用。"],
    ["通知は有効になりませんでした。", "Notifications were not enabled.", "未能启用通知。"],
    ["通知を表示できませんでした。ブラウザーの設定を確認してください。", "Could not show a notification. Check your browser settings.", "无法显示通知。请检查浏览器设置。"],
    ["＋ 追加", "＋ Add", "＋ 添加"],
    ["お気に入り", "Favorites", "收藏"],
    ["ピン留め", "Pinned", "置顶"],
    ["お気に入り済み", "Favorited", "已收藏"],
    ["ピン留め済み", "Pinned", "已置顶"],
    ["☆ お気に入り", "☆ Favorite", "☆ 收藏"],
    ["★ お気に入り済み", "★ Favorited", "★ 已收藏"],
    ["📌 ピン留め", "📌 Pin", "📌 置顶"],
    ["📌 ピン留め済み", "📌 Pinned", "📌 已置顶"],
    ["宿題へ登録", "Add as homework", "添加为作业"],
    ["宿題として登録しました。", "Added as homework.", "已添加为作业。"],
    ["提出日が設定された宿題がありません。", "No homework has a due date.", "没有设置截止日期的作业。"],
    ["保存しました。", "Saved.", "已保存。"],
    ["ツール設定とデータ", "Tool preferences and data", "工具设置和数据"],
    ["ツールの絞り込み", "Filter tools", "筛选工具"],
    ["データを書き出す", "Export data", "导出数据"],
    ["データを読み込む", "Import data", "导入数据"],
    ["データはこのブラウザー内に保存されます。バックアップファイルは安全な場所に保管してください。", "Data is stored in this browser. Keep backup files somewhere safe.", "数据保存在此浏览器中。请将备份文件保存在安全的位置。"],
    ["バックアップを書き出しました。", "Backup exported.", "备份已导出。"],
    ["バックアップを読み込みました。", "Backup imported.", "备份已导入。"],
    ["PLAN YOUR DAY", "PLAN YOUR DAY", "规划每一天"],
    ["＋ 予定を追加", "＋ Add reminder", "＋ 添加提醒"],
    ["今日", "Today", "今天"],
    ["予定一覧", "Reminders", "提醒列表"],
    ["予定を追加", "Add reminder", "添加提醒"],
    ["NEW REMINDER", "NEW REMINDER", "新建提醒"],
    ["予定追加を閉じる", "Close reminder form", "关闭提醒表单"],
    ["予定", "Reminder", "提醒"],
    ["日付", "Date", "日期"],
    ["時刻（任意）", "Time (optional)", "时间（可选）"],
    ["メモ", "Note", "备注"],
    ["保存する", "Save", "保存"],
    ["例：数学の宿題", "e.g. Math homework", "例如：数学作业"],
    ["場所や持ち物など", "Location, items to bring, etc.", "地点、携带物品等"],
    ["予定はまだありません。カレンダーの日付をクリックして追加できます。", "No reminders yet. Select a date on the calendar to add one.", "还没有提醒。点击日历日期即可添加。"],
    ["ju!tools", "ju!tools", "ju!tools"],
    ["学校生活ツール", "School life tools", "校园生活工具"],
    ["学生のためのツール集", "Tools for students", "学生工具箱"],
    ["学校生活に寄り添うツール", "Tools for everyday school life", "为日常校园生活设计"],
    ["下へスクロールして選ぶ ↓", "Scroll down to choose ↓", "向下滚动并选择 ↓"],
    ["ツールを見てみる", "Explore the tools", "浏览工具"],
    ["ツールを開く", "Open tool", "打开工具"],
    ["01 / 時間", "01 / Time", "01 / 时间"],
    ["02 / メモ", "02 / Notes", "02 / 备忘"],
    ["03 / 予定", "03 / Plans", "03 / 计划"],
    ["学校生活を、", "School life,", "校园生活，"],
    ["もっと軽やかに。", "made a little easier.", "更加轻松。"],
    ["時間割も、メモも、予定も。", "Timetables, notes, and plans.", "课程表、备忘录和计划。"],
    ["時間割も、メモも、学習も、課題も。", "Timetables, notes, study, and homework.", "课程表、备忘录、学习和作业。"],
    ["毎日にちょうどいいツールを、ひとつに。", "Everyday tools, all in one place.", "将日常实用工具集于一处。"],
    ["使いたいツールを選ぶ", "Choose a tool", "选择工具"],
    ["目的に合わせて、すぐに使い始められます。", "Find the right tool and get started.", "按需选择工具，即刻开始使用。"],
    ["ju!toolsのアプリ", "ju!tools apps", "ju!tools 应用"],
    ["校時の進捗", "Period progress", "课时进度"],
    ["課題登録を閉じる", "Close assignment form", "关闭作业表单"],
    ["時間割編集を閉じる", "Close timetable editor", "关闭课程表编辑器"],
    ["アニメーション設定を閉じる", "Close animation settings", "关闭动画设置"],
    ["虹色の色1", "Rainbow color 1", "彩虹颜色 1"],
    ["虹色の色2", "Rainbow color 2", "彩虹颜色 2"],
    ["虹色の色3", "Rainbow color 3", "彩虹颜色 3"],
    ["虹色の色4", "Rainbow color 4", "彩虹颜色 4"],
    ["虹色の色5", "Rainbow color 5", "彩虹颜色 5"],
    ["虹色の色6", "Rainbow color 6", "彩虹颜色 6"],
    ["普通（32個）", "Normal (32)", "普通（32 个）"],
    ["少なめ（12個）", "Few (12)", "较少（12 个）"],
    ["多め（60個）", "More (60)", "较多（60 个）"],
    ["とても多い（100個）", "Many (100)", "很多（100 个）"],
    ["なし", "None", "无"],
    ["カレンダーの日付をクリックして追加できます。", "Select a calendar date to add one.", "点击日历日期即可添加。"],
    ["残り時間", "Time remaining", "剩余时间"],
    ["時限の進捗", "Period progress", "课时进度"],
    ["クラッカーの量", "Confetti amount", "彩纸数量"],
    ["量を少なくすると、端末への負荷を抑えられます。", "Fewer pieces reduce the load on your device.", "减少数量可降低设备负载。"],
    ["大量（100個）", "Many (100)", "大量（100 个）"],
    ["← ju!tools", "← ju!tools", "← ju!tools"],
    ["すべての予定", "All reminders", "所有提醒"],
    ["チャイム済み", "Bell has rung", "铃声已响"],
    ["通常", "Regular", "常规"],
    ["短縮", "Shortened", "缩短"],
    ["テスト", "Exam", "考试"],
    ["無題", "Untitled", "无标题"],
    ["新しい予定", "New event", "新日程"],
    ["接続中", "Connecting", "正在连接"],
    ["課題を取得できませんでした。Googleカレンダーの権限を確認してください。", "Could not load assignments. Check Google Calendar permissions.", "无法获取作业，请检查 Google 日历权限。"],
    ["Google CloudのOAuthクライアントIDをscript.jsのGOOGLE_CLIENT_IDに設定してください。", "Set the Google Cloud OAuth client ID in GOOGLE_CLIENT_ID in script.js.", "请在 script.js 的 GOOGLE_CLIENT_ID 中设置 Google Cloud OAuth 客户端 ID。"],
    ["CSVの引用符の後に不正な文字があります。", "Unexpected character after a CSV quote.", "CSV 引号后存在无效字符。"],
    ["CSVの引用符が閉じられていません。", "A CSV quote is not closed.", "CSV 引号未闭合。"],
    ["CSVに読み込めるデータがありません。", "The CSV has no data to import.", "CSV 中没有可导入的数据。"],
    ["CSVの1行目に「校時,名称,開始時刻,終了時刻」の列が必要です。", "The first CSV row must contain mode, name, start time, and end time columns.", "CSV 第一行必须包含校时、名称、开始时间和结束时间列。"],
    ["CSVに読み込める時間割がありません。", "No timetable entries were found in the CSV.", "CSV 中没有可导入的课时。"],
    ["じゅかうんと", "ju!tools", "ju!tools"],
    ["ju!tools - 学校生活を支えるツール", "ju!tools - Tools for school life", "ju!tools - 校园生活工具"],
    ["校時表に合わせて現在の時限と残り時間を表示する、ju!count。", "ju!count shows the current class period and time remaining.", "ju!count 显示当前课时和剩余时间。"],
    ["ju!memo", "ju!memo", "ju!memo"],
    ["月", "Mon", "一"],
    ["火", "Tue", "二"],
    ["水", "Wed", "三"],
    ["木", "Thu", "四"],
    ["金", "Fri", "五"],
    ["土", "Sat", "六"],
    ["日", "Sun", "日"],
    ["放課後 - ju!count", "After school - ju!count", "放学后 - ju!count"],
    ["Googleログイン機能を読み込み中です。少し待ってから再試行してください。", "Loading Google sign-in. Wait a moment and try again.", "正在加载 Google 登录，请稍候再试。"],
    ["Googleカレンダーへの接続に失敗しました。", "Could not connect to Google Calendar.", "无法连接到 Google 日历。"],
    ["今後30日間の予定を表示しています。", "Showing events for the next 30 days.", "正在显示未来 30 天的日程。"],
    ["予定を取得できませんでした。Googleカレンダーの権限を確認してください。", "Could not load events. Check Google Calendar permissions.", "无法获取日程，请检查 Google 日历权限。"],
    ["プレビュー", "Preview", "预览"],
    ["もう一度試してください。", "Please try again.", "请重试。"],
    ["プライバシーポリシー系統", "Privacy policy", "隐私政策"],
    ["朝活動・学活", "Morning activities / homeroom", "晨间活动 / 班会"],
    ["給食準備・給食", "Lunch preparation / lunch", "午餐准备 / 午餐"],
    ["清掃", "Cleaning", "打扫"],
    ["昼休み", "Lunch break", "午休"],
    ["学活", "Homeroom", "班会"],
    ["1時間目", "Period 1", "第 1 节"],
    ["2時間目", "Period 2", "第 2 节"],
    ["3時間目", "Period 3", "第 3 节"],
    ["4時間目", "Period 4", "第 4 节"],
    ["5時間目", "Period 5", "第 5 节"],
    ["6時間目", "Period 6", "第 6 节"],
    ["1時間目（テスト）", "Period 1 (exam)", "第 1 节（考试）"],
    ["2時間目（テスト）", "Period 2 (exam)", "第 2 节（考试）"],
    ["3時間目（テスト）", "Period 3 (exam)", "第 3 节（考试）"],
    ["4時間目（テスト）", "Period 4 (exam)", "第 4 节（考试）"],
    ["5時間目（テスト）", "Period 5 (exam)", "第 5 节（考试）"],
    ["6時間目（テスト）", "Period 6 (exam)", "第 6 节（考试）"],
    ["休憩", "Break", "休息"],
    ["01 — 10", "01 — 10", "01 — 10"],
    ["04 / 学習", "04 / Study", "04 / 学习"],
    ["05 / 復習", "05 / Review", "05 / 复习"],
    ["06 / 表示", "06 / Display", "06 / 显示"],
    ["07 / カメラ", "07 / Camera", "07 / 相机"],
    ["08 / 共有", "08 / Share", "08 / 分享"],
    ["09 / タスク", "09 / Tasks", "09 / 任务"],
    ["10 / 課題", "10 / Homework", "10 / 作业"],
    ["ポモドーロタイマー", "Pomodoro timer", "番茄钟"],
    ["フラッシュカード", "Flashcards", "闪卡"],
    ["文字を大きく表示・読み上げ", "Large text and read aloud", "放大文字并朗读"],
    ["カメラで自分を確認", "Check yourself with the camera", "通过相机查看自己"],
    ["QRコードを作成", "Create a QR code", "生成二维码"],
    ["やることを整理", "Organize tasks", "整理待办事项"],
    ["提出物を管理・カレンダー連携", "Manage homework and calendars", "管理作业并同步日历"],
    ["使いたいツールを選んでください。データは原則この端末のブラウザーに保存されます。", "Choose a tool. Data is generally saved in this device's browser.", "请选择工具。数据通常保存在此设备的浏览器中。"],
    ["ツールを開く ↗", "Open tool ↗", "打开工具 ↗"],
    ["ポモドーロタイマーで集中と休憩を管理。", "Manage focus and breaks with a Pomodoro timer.", "使用番茄钟管理专注和休息。"],
    ["自分で作るフラッシュカードで復習。", "Review with your own flashcards.", "使用自制闪卡进行复习。"],
    ["文字を大きく表示して読み上げ。", "Display large text and read it aloud.", "放大文字并朗读。"],
    ["カメラで自分を確認。映像は端末内だけで表示。", "Check yourself with the camera. Video stays on your device.", "通过相机查看自己。视频仅显示在设备本地。"],
    ["文字やURLからQRコードを端末内で作成。", "Create QR codes from text or URLs on your device.", "在设备本地根据文字或网址生成二维码。"],
    ["曜日ごとの授業予定表を登録・管理。", "Add and manage weekly class schedules.", "添加和管理每周课程表。"],
    ["電卓、テスト分析、レポート作成を支援。", "Calculator, test analysis, and report-writing tools.", "计算器、考试分析和报告写作工具。"],
    ["09 / 時間割", "09 / Timetable", "09 / 课程表"],
    ["10 / 計算", "10 / Calculator", "10 / 计算"],
    ["曜日ごとの授業予定表", "Weekly class timetable", "每周课程表"],
    ["電卓・テスト分析・レポート支援", "Calculator, test analysis, and report tools", "计算器、考试分析和报告工具"],
    ["日々のタスクを整理し、課題にも連携。", "Organize daily tasks and link them to homework.", "整理日常任务并关联作业。"],
    ["課題を管理し、ju!countや予定表と連携。", "Manage homework and sync it with ju!count and your calendar.", "管理作业并与 ju!count 和日历同步。"],
    ["ju!tools - 学校生活ツール", "ju!tools - School life tools", "ju!tools - 校园生活工具"],
    ["ju!study - ju!tools", "ju!study - ju!tools", "ju!study - ju!tools"],
    ["ju!card - ju!tools", "ju!card - ju!tools", "ju!card - ju!tools"],
    ["ju!board - ju!tools", "ju!board - ju!tools", "ju!board - ju!tools"],
    ["ju!mirror - ju!tools", "ju!mirror - ju!tools", "ju!mirror - ju!tools"],
    ["ju!qr - ju!tools", "ju!qr - ju!tools", "ju!qr - ju!tools"],
    ["ju!time - ju!tools", "ju!time - ju!tools", "ju!time - ju!tools"],
    ["ju!calc - ju!tools", "ju!calc - ju!tools", "ju!calc - ju!tools"],
    ["ju!time", "ju!time", "ju!time"],
    ["ju!calc", "ju!calc", "ju!calc"],
    ["ju!todo - ju!tools", "ju!todo - ju!tools", "ju!todo - ju!tools"],
    ["ju!HW - ju!tools", "ju!HW - ju!tools", "ju!HW - ju!tools"],
    ["曜日ごとの授業を登録し、時間割を見やすく管理します。", "Add lessons by weekday and manage your timetable.", "按星期登记课程并管理课表。"],
    ["授業を登録", "Add a class", "添加课程"],
    ["曜日", "Weekday", "星期"],
    ["日曜日", "Sunday", "星期日"],
    ["月曜日", "Monday", "星期一"],
    ["火曜日", "Tuesday", "星期二"],
    ["水曜日", "Wednesday", "星期三"],
    ["木曜日", "Thursday", "星期四"],
    ["金曜日", "Friday", "星期五"],
    ["土曜日", "Saturday", "星期六"],
    ["授業名", "Class name", "课程名称"],
    ["教室・場所（任意）", "Room or location (optional)", "教室或地点（可选）"],
    ["例：数学", "e.g. Mathematics", "例如：数学"],
    ["例：3年1組", "e.g. Class 3-1", "例如：三年一班"],
    ["授業を追加", "Add class", "添加课程"],
    ["編集をキャンセル", "Cancel editing", "取消编辑"],
    ["編集", "Edit", "编辑"],
    ["授業はまだ登録されていません。", "No classes have been added yet.", "尚未添加课程。"],
    ["予定表はこのブラウザー内に保存されます。", "The timetable is saved in this browser.", "课表保存在此浏览器中。"],
    ["授業名と時刻を確認してください。終了時刻は開始時刻より後にしてください。", "Check the class name and times. The end time must be after the start time.", "请检查课程名称和时间。结束时间必须晚于开始时间。"],
    ["同じ曜日の授業時間が重なっています。", "This class overlaps another class on the same weekday.", "同一天的课程时间有重叠。"],
    ["授業を更新しました。", "Class updated.", "课程已更新。"],
    ["授業を登録しました。", "Class added.", "课程已添加。"],
    ["授業を削除しました。", "Class deleted.", "课程已删除。"],
    ["授業が見つかりません。", "Class not found.", "未找到课程。"],
    ["計算、テストの振り返り、レポート作成をまとめて支援します。", "Tools for calculations, test review, and report writing.", "提供计算、考试复盘和报告写作工具。"],
    ["電卓", "Calculator", "计算器"],
    ["一文字削除", "Delete one character", "删除一个字符"],
    ["計算式を確認してください。", "Check the expression.", "请检查算式。"],
    ["括弧の対応を確認してください。", "Check the parentheses.", "请检查括号是否匹配。"],
    ["0では割れません。", "Cannot divide by zero.", "不能除以零。"],
    ["テストの記録", "Test records", "考试记录"],
    ["教科・テスト名", "Subject or test name", "科目或考试名称"],
    ["例：数学 中間テスト", "e.g. Math midterm", "例如：数学期中考试"],
    ["実施日", "Test date", "考试日期"],
    ["得点", "Score", "得分"],
    ["満点", "Maximum score", "满分"],
    ["テストを記録", "Save test", "记录考试"],
    ["テスト記録はまだありません。", "No test records yet.", "尚无考试记录。"],
    ["テストの分析", "Test analysis", "考试分析"],
    ["テストを記録すると、平均や教科ごとの結果を確認できます。", "Record tests to see your average and subject results.", "记录考试后即可查看平均分和各科结果。"],
    ["記録件数", "Records", "记录数"],
    ["平均得点率", "Average percentage", "平均得分率"],
    ["最高得点率", "Best percentage", "最高得分率"],
    ["教科別平均", "Average by subject", "各科平均"],
    ["得点は0以上、満点以下で入力してください。", "Enter a score from zero to the maximum score.", "得分须介于零和满分之间。"],
    ["テストを記録しました。", "Test recorded.", "考试已记录。"],
    ["テスト記録を削除しました。", "Test record deleted.", "考试记录已删除。"],
    ["割り勘計算", "Split the bill", "分摊账单"],
    ["合計金額（円）", "Total amount (yen)", "总金额（日元）"],
    ["人数", "Number of people", "人数"],
    ["チップ・追加料金（%）", "Tip or extra charge (%)", "小费或额外费用（%）"],
    ["計算する", "Calculate", "计算"],
    ["追加料金込みの合計", "Total including extra charge", "含额外费用的总额"],
    ["一人あたり", "Per person", "人均"],
    ["全員同じ金額です。", "Everyone pays the same amount.", "每人金额相同。"],
    ["金額・人数・追加料金を確認してください。", "Check the amount, number of people, and extra charge.", "请检查金额、人数和额外费用。"],
    ["レポート文字数・原稿用紙表示", "Report character count and manuscript paper", "报告字数和稿纸预览"],
    ["レポート本文", "Report text", "报告正文"],
    ["ここにレポート本文を入力", "Enter your report here", "在此输入报告正文"],
    ["文字数", "Characters", "字数"],
    ["空白を除く", "Without whitespace", "不含空白"],
    ["行数", "Lines", "行数"],
    ["原稿用紙（400字）", "Manuscript pages (400 characters)", "稿纸页数（每页400字）"],
    ["読み上げ速度", "Reading speed", "朗读速度"],
    ["ゆっくり（300字/分）", "Slow (300 characters/min)", "慢速（每分钟300字）"],
    ["標準（400字/分）", "Standard (400 characters/min)", "标准（每分钟400字）"],
    ["速め（500字/分）", "Fast (500 characters/min)", "快速（每分钟500字）"],
    ["読み上げ目安:", "Estimated reading time:", "预计朗读时间："],
    ["原稿用紙プレビュー", "Manuscript paper preview", "稿纸预览"],
    ["前のページ", "Previous page", "上一页"],
    ["次のページ", "Next page", "下一页"],
    ["前へ", "Previous", "上一页"],
    ["次へ", "Next", "下一页"],
    ["ポモドーロタイマーで集中と休憩を切り替え、学習時間を記録します。", "Switch between focus and breaks with a Pomodoro timer and track study sessions.", "使用番茄钟切换专注与休息，并记录学习时长。"],
    ["集中時間が終わると、次のフェーズに切り替わります。タスクを選ぶと完了セッションに関連付けられます。", "When a focus or break period ends, the timer switches phases. Choose a task to associate it with completed sessions.", "专注或休息时间结束后，计时器会切换阶段。选择任务即可关联已完成的学习时段。"],
    ["集中時間（分）", "Focus (minutes)", "专注时间（分钟）"],
    ["休憩時間（分）", "Break (minutes)", "休息时间（分钟）"],
    ["関連タスク", "Related task", "关联任务"],
    ["タスクなし", "No task", "无任务"],
    ["開始", "Start", "开始"],
    ["一時停止", "Pause", "暂停"],
    ["リセット", "Reset", "重置"],
    ["休憩へ", "Start break", "开始休息"],
    ["集中へ", "Back to focus", "开始专注"],
    ["通知を有効化", "Enable notifications", "启用通知"],
    ["今日の完了セッション", "Completed sessions today", "今日完成的学习时段"],
    ["学習時間が終わると、次のフェーズに切り替わります。タスクを選ぶと完了セッションに関連付けられます。", "The timer switches phases when a session ends. Select a task to link it to completed sessions.", "学习时段结束后计时器会切换阶段。选择任务即可关联已完成的学习时段。"],
    ["集中時間が終わりました。休憩に切り替えます。", "Focus time is over. Switching to break.", "专注时间结束，开始休息。"],
    ["休憩が終わりました。次の集中を始めましょう。", "Break is over. Start your next focus session.", "休息结束，开始下一轮专注吧。"],
    ["通知を有効にしました。", "Notifications enabled.", "已启用通知。"],
    ["このブラウザーは通知に対応していません。", "This browser does not support notifications.", "此浏览器不支持通知。"],
    ["通知が許可されていません。ブラウザー設定を確認してください。", "Notifications were not allowed. Check your browser settings.", "通知未获准，请检查浏览器设置。"],
    ["自分で作ったフラッシュカードで、覚えたい内容をくり返し復習できます。", "Review what you want to learn with your own flashcards.", "使用自制闪卡反复复习想记住的内容。"],
    ["復習する", "Review", "复习"],
    ["答えを見る", "Show answer", "查看答案"],
    ["もう一度", "Again", "再复习一次"],
    ["覚えた", "Got it", "记住了"],
    ["今日復習するカードはありません。カードを追加して学習を始めましょう。", "No cards are due today. Add a card to get started.", "今天没有需要复习的卡片。添加卡片开始学习吧。"],
    ["カードを追加", "Add a card", "添加卡片"],
    ["問題", "Question", "问题"],
    ["答え", "Answer", "答案"],
    ["カードを保存", "Save card", "保存卡片"],
    ["保存済みカード", "Saved cards", "已保存的卡片"],
    ["カードをJSONで保存", "Export cards as JSON", "将卡片导出为 JSON"],
    ["保存されたカードはありません。", "No saved cards.", "没有已保存的卡片。"],
    ["カードを保存しました。", "Card saved.", "卡片已保存。"],
    ["文字を大きく表示し、全画面表示や読み上げにも使えます。", "Display large text, use full-screen mode, or read it aloud.", "放大文字显示，支持全屏和朗读。"],
    ["表示する文字", "Text to display", "要显示的文字"],
    ["文字サイズ", "Text size", "文字大小"],
    ["背景", "Background", "背景"],
    ["明るい", "Light", "明亮"],
    ["暗い", "Dark", "深色"],
    ["黄色", "Yellow", "黄色"],
    ["全画面表示", "Full screen", "全屏显示"],
    ["読み上げ", "Read aloud", "朗读"],
    ["コピー", "Copy", "复制"],
    ["ここに表示したい文字を入力", "Enter the text to display", "输入要显示的文字"],
    ["文字を入力すると、ここに大きく表示されます。", "Text you enter will appear here in large type.", "输入的文字会在此处放大显示。"],
    ["文字をコピーしました。", "Text copied.", "文字已复制。"],
    ["読み上げる文字を入力してください。", "Enter text to read aloud.", "请输入要朗读的文字。"],
    ["このブラウザーは読み上げに対応していません。", "This browser does not support text-to-speech.", "此浏览器不支持朗读。"],
    ["インカメラなどの映像を端末内で確認します。映像や音声は保存・送信しません。", "Preview your camera on this device. Video and audio are not saved or sent.", "在设备本地预览相机画面。视频和音频不会保存或发送。"],
    ["カメラは「起動」を押したときだけ使います。ブラウザーからカメラ利用の許可を求められます。", "The camera starts only when you press Start. Your browser will ask for camera permission.", "仅在按下“启动”后使用相机。浏览器会请求相机权限。"],
    ["カメラを起動", "Start camera", "启动相机"],
    ["カメラを停止", "Stop camera", "停止相机"],
    ["暗所チェック表示", "Low-light check view", "暗处查看模式"],
    ["左右反転", "Mirror horizontally", "水平翻转"],
    ["明るさ", "Brightness", "亮度"],
    ["カメラのプレビュー", "Camera preview", "相机预览"],
    ["この環境ではカメラを利用できません。HTTPSまたはlocalhostで開いてください。", "Camera access is unavailable here. Open this site over HTTPS or localhost.", "当前环境无法使用相机。请通过 HTTPS 或 localhost 打开。"],
    ["カメラ映像はこの端末だけに表示されています。", "Camera preview is displayed only on this device.", "相机画面仅在此设备上显示。"],
    ["文章やURLからQRコードを作成します。生成は端末内で行い、入力内容を外部へ送信しません。", "Create QR codes from text or URLs on this device. Your input is not sent elsewhere.", "在设备本地根据文字或网址生成二维码。输入内容不会发送到外部。"],
    ["QRにしたい内容", "Text or URL for the QR code", "要生成二维码的文字或网址"],
    ["URLや文字を入力", "Enter a URL or text", "输入网址或文字"],
    ["QRを作成", "Create QR code", "生成二维码"],
    ["QRを保存（SVG）", "Save QR code (SVG)", "保存二维码（SVG）"],
    ["入力内容とQRコードは外部サービスへ送られません。印刷・共有前に、読み取り可能か確認してください。", "Your input and QR code are not sent to external services. Test the code before printing or sharing.", "输入内容和二维码不会发送到外部服务。打印或分享前请确认可以正常读取。"],
    ["QRコードを作成しました。", "QR code created.", "二维码已生成。"],
    ["QRコードを作成できません。文字数を減らして再試行してください。", "Could not create the QR code. Try using less text.", "无法生成二维码，请减少文字后重试。"],
    ["QR生成ライブラリを読み込めませんでした。ページを再読み込みしてください。", "Could not load the QR generator. Reload the page.", "无法加载二维码生成器，请重新加载页面。"],
    ["QRにしたい内容を入力してください。", "Enter text for the QR code.", "请输入要生成二维码的内容。"],
    ["やることを整理し、提出日があるタスクはju!HWへ登録できます。", "Organize tasks and add tasks with due dates to ju!HW.", "整理待办事项，并将有截止日期的任务添加到 ju!HW。"],
    ["タスクを追加", "Add a task", "添加任务"],
    ["タスク名", "Task", "任务名称"],
    ["期限（任意）", "Due date (optional)", "截止日期（可选）"],
    ["メモ（任意）", "Note (optional)", "备注（可选）"],
    ["追加", "Add", "添加"],
    ["タスク一覧", "Task list", "任务列表"],
    ["提出日を設定して「ju!HWへ登録」を選ぶと、ju!countとju!reminderにも課題・予定として反映されます。", "Set a due date and choose Add to ju!HW to sync the task with ju!count and ju!reminder.", "设置截止日期并选择“添加到 ju!HW”，即可同步到 ju!count 和 ju!reminder。"],
    ["期限なし", "No due date", "无截止日期"],
    ["期限: ", "Due: ", "截止："],
    ["提出日: ", "Due: ", "截止日期："],
    ["完了: ", "Completed: ", "完成："],
    ["ju!HWへ登録", "Add to ju!HW", "添加到 ju!HW"],
    ["ju!HWに登録済み", "Added to ju!HW", "已添加到 ju!HW"],
    ["タスクはありません。上のフォームから追加できます。", "No tasks yet. Add one using the form above.", "还没有任务。可使用上方表单添加。"],
    ["ju!HWへ登録するには期限を設定してください。", "Set a due date before adding this to ju!HW.", "请先设置截止日期，再添加到 ju!HW。"],
    ["ju!HWに登録しました。ju!countとju!reminderにも反映されます。", "Added to ju!HW and synced with ju!count and ju!reminder.", "已添加到 ju!HW，并同步至 ju!count 和 ju!reminder。"],
    ["タスクを追加しました。", "Task added.", "任务已添加。"],
    ["提出物を管理します。ju!countの課題とju!reminderの予定表に同期し、カレンダー用ICSも出力できます。", "Manage homework, sync it with ju!count and ju!reminder, and export an ICS calendar file.", "管理作业，与 ju!count 和 ju!reminder 同步，并可导出 ICS 日历文件。"],
    ["課題を追加", "Add homework", "添加作业"],
    ["課題名", "Homework", "作业名称"],
    ["提出日", "Due date", "截止日期"],
    ["詳細（任意）", "Details (optional)", "详情（可选）"],
    ["未完了の課題", "Open homework", "未完成的作业"],
    ["ju!count・ju!reminderと共有されます。", "Shared with ju!count and ju!reminder.", "与 ju!count 和 ju!reminder 共享。"],
    ["カレンダー用ICSを出力", "Export ICS calendar file", "导出 ICS 日历文件"],
    ["完了にする", "Mark complete", "标记为完成"],
    ["Google カレンダー、Appleカレンダー、Outlookなどに読み込めます。データは外部へ自動送信しません。", "Import the ICS file into Google Calendar, Apple Calendar, Outlook, and other calendar apps. Data is not sent automatically.", "可将 ICS 文件导入 Google 日历、Apple 日历、Outlook 等应用。数据不会自动发送到外部。"],
    ["完了した課題", "Completed homework", "已完成的作业"],
    ["課題はありません。上のフォームから追加できます。", "No homework yet. Add it using the form above.", "还没有作业。可使用上方表单添加。"],
    ["完了した課題はありません。", "No completed homework.", "没有已完成的作业。"],
    ["課題を保存しました。ju!countとju!reminderにも反映されます。", "Homework saved and synced with ju!count and ju!reminder.", "作业已保存，并同步至 ju!count 和 ju!reminder。"],
    ["課題を完了にしました。", "Homework marked complete.", "作业已标记为完成。"],
    ["課題を削除しました。", "Homework deleted.", "作业已删除。"],
    ["提出日が設定された課題がありません。", "No homework has a due date.", "没有设置截止日期的作业。"],
    ["ICSファイルを出力しました。", "ICS file exported.", "已导出 ICS 文件。"],
    ["JU!TOOLS / SCHOOL LIFE", "JU!TOOLS / SCHOOL LIFE", "JU!TOOLS / 校园生活"],
    ["集中", "Focus", "专注"],
    ["今日はまだ完了セッションがありません。", "No sessions completed today yet.", "今天还没有完成的学习时段。"],
    ["ICSファイルはGoogle カレンダー、Appleカレンダー、Outlookなどに読み込めます。データは外部へ自動送信しません。", "Import the ICS file into Google Calendar, Apple Calendar, Outlook, and other calendar apps. Data is not sent automatically.", "可将 ICS 文件导入 Google 日历、Apple 日历、Outlook 等应用。数据不会自动发送到外部。"],
    ["QRファイルを保存しました。", "QR file saved.", "二维码文件已保存。"],
    ["保存されたタイマーを読み込めません。リセットして再開してください。", "Could not load the saved timer. Reset it before restarting.", "无法加载已保存的计时器。请重置后重新开始。"],
    ["関連タスクを読み込めませんでした。", "Could not load related tasks.", "无法加载关联任务。"],
    ["保存された文章を読み込めませんでした。", "Could not load the saved text.", "无法加载已保存的文字。"],
    ["ju!toolsのプライバシーポリシー", "ju!tools Privacy Policy", "ju!tools 隐私政策"],
    ["ju!toolsの利用規約", "ju!tools Terms of Use", "ju!tools 使用条款"],
    ["プライバシーポリシー | ju!tools", "Privacy Policy | ju!tools", "隐私政策 | ju!tools"],
    ["利用規約 | ju!tools", "Terms of Use | ju!tools", "使用条款 | ju!tools"],
    ["← ju!tools ホームへ戻る", "← Back to ju!tools Home", "← 返回 ju!tools 首页"],
    ["制定日：2026年12月9日", "Effective date: December 9, 2026", "制定日期：2026年12月9日"],
    ["運営者：しろつめくま", "Operator: しろつめくま", "运营者：しろつめくま"],
    ["しろつめくま（以下「運営者」）は、ju!tools（以下「本サービス」）で取り扱う利用者の情報について、次のとおり定めます。", "Shirotsumekuma (the \"Operator\") sets out below how user information is handled by ju!tools (the \"Service\").", "しろつめくま（以下简称“运营者”）就 ju!tools（以下简称“本服务”）处理用户信息的方式规定如下。"],
    ["1. 取得・保存する情報", "1. Information collected and stored", "1. 收集与保存的信息"],
    ["本サービスでは、アカウント登録やお問い合わせフォームによる情報収集は行っていません。利用者が入力したメモ、課題、予定、授業予定表、テスト記録、フラッシュカード、タイマー記録、設定などは、原則として利用中のブラウザーのローカルストレージに保存されます。", "The Service does not collect information through account registration or contact forms. Memos, assignments, plans, class timetables, test records, flashcards, timer records, settings, and other information entered by users are generally stored in the local storage of the browser in use.", "本服务不通过账户注册或联系表单收集信息。用户输入的备忘录、作业、计划、课程表、考试记录、闪卡、计时记录及设置等，原则上保存在当前浏览器的本地存储中。"],
    ["これらのデータは本サービスのサーバーへ自動送信されません。ブラウザーのサイトデータを削除すると失われることがあり、保存したデータは同じブラウザー・端末でのみ利用できます。端末の共有、バックアップ、ブラウザー同期の設定は利用者ご自身で管理してください。", "This data is not automatically sent to the Service's servers. It may be lost if browser site data is cleared and is available only in the same browser and device. Users are responsible for managing device sharing, backups, and browser sync settings.", "这些数据不会自动发送至本服务的服务器。清除浏览器站点数据可能会导致数据丢失，保存的数据仅可在同一浏览器和设备上使用。用户应自行管理设备共享、备份及浏览器同步设置。"],
    ["2. カメラ・通知・クリップボード", "2. Camera, notifications, and clipboard", "2. 摄像头、通知与剪贴板"],
    ["ju!mirrorでカメラを使う場合、利用者が起動操作を行い、ブラウザーの許可を与えた後に映像を画面へ表示します。マイクは使用せず、映像を本サービスが録画・保存・送信することはありません。", "When using the camera in ju!mirror, the user must start it and grant browser permission before video is displayed. The microphone is not used, and the Service does not record, store, or transmit the video.", "在 ju!mirror 中使用摄像头时，用户须主动启动并授予浏览器权限，之后才会显示画面。本服务不使用麦克风，也不会录制、保存或传输视频。"],
    ["ju!studyの通知は、利用者が通知機能を選び、ブラウザーで許可した場合に表示されます。ju!boardの読み上げやコピーなどはブラウザーの機能を使い、その処理はブラウザーやOSの仕様に従います。", "ju!study notifications appear only when the user chooses the notification feature and grants browser permission. ju!board speech and copy functions use browser features and are subject to browser and operating-system behavior.", "只有用户选择通知功能并授予浏览器权限后，ju!study 才会显示通知。ju!board 的朗读和复制功能使用浏览器功能，其处理方式遵循浏览器和操作系统的规则。"],
    ["3. QRコード・カレンダー出力", "3. QR codes and calendar exports", "3. 二维码与日历导出"],
    ["ju!qrのコード生成とju!HWのICSファイル作成は端末内で行い、入力内容や課題データを外部サービスへ自動送信しません。ICSファイルを利用者が別のカレンダーサービスへ読み込んだ後の情報の取扱いは、そのサービスの規約・ポリシーに従います。", "ju!qr generates codes and ju!HW creates ICS files on the user's device. Input and assignment data are not automatically sent to external services. Once a user imports an ICS file into another calendar service, that service's terms and privacy policy apply.", "ju!qr 在用户设备上生成二维码，ju!HW 在设备上创建 ICS 文件，不会自动向外部服务发送输入内容或作业数据。用户将 ICS 文件导入其他日历服务后，信息处理方式遵循该服务的条款和隐私政策。"],
    ["4. アクセス解析・Cookie・第三者提供", "4. Analytics, cookies, and sharing with third parties", "4. 访问分析、Cookie 与向第三方提供信息"],
    ["本サービスでは、独自のアクセス解析、広告配信、追跡目的のCookieを現在利用していません。機能データや設定の保存にはブラウザーのローカルストレージを使います。", "The Service currently does not use its own analytics, advertising, or tracking cookies. Browser local storage is used to save feature data and settings.", "本服务目前不使用自有访问分析、广告投放或跟踪用途的 Cookie。功能数据和设置保存在浏览器本地存储中。"],
    ["本サイトの配信に利用するホスティング事業者等が、サイト運営に必要なアクセスログなどを取り扱う場合があります。詳細は各事業者のプライバシーポリシーをご確認ください。", "The hosting provider used to deliver this site may handle access logs and other data needed to operate the site. See the provider's privacy policy for details.", "用于托管本网站的服务提供商可能会处理运营网站所需的访问日志等信息。详情请查看相关服务提供商的隐私政策。"],
    ["運営者は、法令に基づく場合を除き、利用者の同意なく利用者の情報を第三者に提供しません。", "The Operator will not provide user information to third parties without consent, except where required by law.", "除法律要求的情况外，运营者不会在未经用户同意的情况下向第三方提供用户信息。"],
    ["5. お問い合わせで受け取る情報", "5. Information received through inquiries", "5. 通过咨询收到的信息"],
    ["利用者がメールで問い合わせる場合、返信のためにメールアドレスおよび本文に含まれる情報を受け取ります。これらは問い合わせへの回答や必要な連絡に利用し、法令上必要な場合を除いて本人の同意なく第三者に提供しません。", "If a user contacts the Operator by email, the Operator receives the email address and information in the message to respond. This information is used to answer the inquiry and for necessary communications, and is not shared without consent except as required by law.", "用户通过电子邮件咨询时，运营者会收到用于回复的电子邮件地址及邮件正文中的信息。这些信息用于回复咨询和必要联系，除法律要求外，未经本人同意不会提供给第三方。"],
    ["開示・訂正・削除をご希望の場合は下記へご連絡ください。ブラウザーに保存されたデータは、ブラウザーのサイトデータを削除することで利用者ご自身で消去できます。", "To request access, correction, or deletion of information, contact the Operator below. Users can delete data stored in their browser by clearing the browser's site data.", "如需查阅、更正或删除信息，请通过下方方式联系运营者。用户可通过清除浏览器站点数据，自行删除保存在浏览器中的数据。"],
    ["6. ポリシーの変更", "6. Changes to this policy", "6. 政策变更"],
    ["運営者は必要に応じて本ポリシーを改定し、本ページで公表します。改定後の内容は、本ページに掲載した時点から適用されます。", "The Operator may revise this policy as needed. Revisions will be published on this page and take effect when posted.", "运营者可根据需要修订本政策。修订内容将在本页面公布，并自发布时起生效。"],
    ["7. お問い合わせ", "7. Contact", "7. 联系方式"],
    ["本ポリシーに関するお問い合わせは、次のメールアドレスまでご連絡ください。", "For questions about this policy, contact the following email address.", "如对本政策有疑问，请发送邮件至以下地址。"],
    ["利用規約も読む →", "Read the Terms of Use →", "阅读使用条款 →"],
    ["本規約は、しろつめくま（以下「運営者」）が提供するju!toolsのウェブサイトおよび各種ツール（以下「本サービス」）の利用条件を定めます。利用者は本規約に同意のうえ、本サービスを利用するものとします。", "These Terms of Use govern the ju!tools website and tools (the \"Service\") provided by Shirotsumekuma (the \"Operator\"). Users must agree to these terms before using the Service.", "本使用条款规定了由しろつめくま（以下简称“运营者”）提供的 ju!tools 网站及各项工具（以下简称“本服务”）的使用条件。用户须同意本条款后方可使用本服务。"],
    ["1. 本サービス", "1. The Service", "1. 本服务"],
    ["本サービスは、学習や学校生活を支援するツールを提供します。利用料は現在無料ですが、通信料等は利用者の負担です。機能や提供期間は予告なく変更・停止することがあります。", "The Service provides tools to support learning and school life. It is currently free to use, but users are responsible for communication and other charges. Features and availability may change or end without notice.", "本服务提供支持学习和校园生活的工具。目前免费使用，但通信费等由用户承担。功能和服务期限可能会在不另行通知的情况下变更或终止。"],
    ["2. 入力データと端末での保存", "2. User data and device storage", "2. 用户数据与设备存储"],
    ["入力データは原則として利用者のブラウザー内に保存されます。利用者ご自身で管理し、必要な情報は別途保管してください。ブラウザーの設定変更、端末故障、サイトデータの削除等によりデータが失われても、運営者は復元できません。", "Input data is generally stored in the user's browser. Users are responsible for managing it and keeping separate copies of important information. The Operator cannot restore data lost due to browser setting changes, device failure, or deletion of site data.", "输入数据原则上保存在用户的浏览器中。用户应自行管理，并另行保存重要信息。因浏览器设置变更、设备故障或删除站点数据等导致数据丢失时，运营者无法恢复。"],
    ["3. 禁止事項", "3. Prohibited conduct", "3. 禁止事项"],
    ["利用者は、次の行為をしてはなりません。", "Users must not engage in the following conduct:", "用户不得从事以下行为："],
    ["法令または公序良俗に反する行為", "Conduct that violates laws or public order and morals", "违反法律法规或公序良俗的行为"],
    ["運営者または第三者の権利・利益を侵害する行為", "Conduct that infringes the rights or interests of the Operator or a third party", "侵犯运营者或第三方权利、利益的行为"],
    ["本サービスへの不正アクセス、過度な負荷、または運営を妨げる行為", "Unauthorized access to, excessive load on, or disruption of the Service", "未经授权访问本服务、造成过度负载或妨碍本服务运营的行为"],
    ["本サービスを不正な目的で利用する行為", "Using the Service for improper purposes", "将本服务用于不正当目的的行为"],
    ["その他、運営者が不適切と判断する行為", "Any other conduct the Operator considers inappropriate", "运营者认为不适当的其他行为"],
    ["4. 知的財産権", "4. Intellectual property", "4. 知识产权"],
    ["本サービスのデザイン、文章、画像、プログラム等に関する権利は、運営者または正当な権利者に帰属します。法令で認められる場合を除き、無断で複製・改変・転載・再配布してはなりません。同梱ライブラリ等の第三者著作物は、それぞれのライセンスに従います。利用者が入力するデータの権利は、利用者または正当な権利者に留保されます。", "Rights to the Service's design, text, images, programs, and other materials belong to the Operator or their rightful owners. They may not be copied, modified, reproduced, or redistributed without permission, except as permitted by law. Third-party works, including bundled libraries, are subject to their respective licenses. Users or their rightful owners retain rights to data entered by users.", "本服务的设计、文字、图像、程序等相关权利归运营者或合法权利人所有。除法律允许的情况外，未经许可不得复制、修改、转载或再分发。同捆库等第三方作品遵循各自的许可协议。用户输入数据的权利仍归用户或合法权利人所有。"],
    ["5. 外部サービス", "5. External services", "5. 外部服务"],
    ["本サービスは外部サイトへのリンクや端末の機能を利用する場合があります。外部サービスの利用条件や情報の取扱いは、各提供者の規約・ポリシーに従います。ju!qrの生成やICSファイルの作成は端末内で行い、外部カレンダーへ自動送信しません。", "The Service may link to external sites or use device features. The terms and data practices of external services are governed by their providers' terms and policies. ju!qr generation and ICS file creation take place on the device and are not automatically sent to external calendars.", "本服务可能会链接至外部网站或使用设备功能。外部服务的使用条件和信息处理方式遵循其提供商的条款及政策。ju!qr 生成二维码和创建 ICS 文件均在设备上进行，不会自动发送至外部日历。"],
    ["6. 未成年者の利用", "6. Use by minors", "6. 未成年人使用"],
    ["未成年者は、保護者等の法定代理人の同意を得たうえで本サービスを利用してください。", "Minors must obtain consent from a parent or other legal guardian before using the Service.", "未成年人须在取得家长或其他法定代理人同意后使用本服务。"],
    ["7. 免責事項", "7. Disclaimer", "7. 免责声明"],
    ["運営者は、本サービスの正確性、完全性、継続性、特定目的への適合性を保証しません。法令により許される範囲で、本サービスの利用または利用不能により生じた損害について責任を負いません。ただし、運営者に故意または重過失がある場合など、法令上免責が認められない場合はこの限りではありません。", "The Operator does not warrant the accuracy, completeness, availability, or fitness for a particular purpose of the Service. To the extent permitted by law, the Operator is not liable for damage arising from use or inability to use the Service. This does not apply where liability cannot be excluded by law, including cases of intentional misconduct or gross negligence by the Operator.", "运营者不保证本服务的准确性、完整性、持续性或对特定目的的适用性。在法律允许的范围内，运营者不对因使用或无法使用本服务而造成的损失承担责任。但运营者故意或重大过失等依法不得免责的情况除外。"],
    ["8. 規約の変更", "8. Changes to these terms", "8. 条款变更"],
    ["運営者は必要に応じて本規約を改定し、本ページに掲載した時点から改定後の内容を適用します。", "The Operator may revise these terms as needed. Revised terms take effect when posted on this page.", "运营者可根据需要修订本条款。修订后的条款自本页面发布时起生效。"],
    ["9. 準拠法・管轄", "9. Governing law and jurisdiction", "9. 适用法律与管辖"],
    ["本規約は日本法に準拠します。本サービスに関する紛争については、法令により管轄が定まる裁判所を管轄裁判所とします。", "These terms are governed by the laws of Japan. Disputes concerning the Service will be subject to the court with jurisdiction under applicable law.", "本条款适用日本法律。有关本服务的争议，由适用法律规定的有管辖权的法院管辖。"],
    ["10. お問い合わせ", "10. Contact", "10. 联系方式"],
    ["本規約に関するお問い合わせは、次のメールアドレスまでご連絡ください。", "For questions about these terms, contact the following email address.", "如对本条款有疑问，请发送邮件至以下地址。"],
    ["プライバシーポリシーも読む →", "Read the Privacy Policy →", "阅读隐私政策 →"],
    ["関連ページ", "Related pages", "相关页面"]
  ];
  const translations = {
    en: Object.fromEntries(messages.map(([source, english]) => [source, english])),
    zh: Object.fromEntries(messages.map(([source, , chinese]) => [source, chinese]))
  };
  const sourceValues = new WeakMap();
  const attributeSources = new WeakMap();
  const translatableAttributes = ["aria-label", "title", "placeholder", "content"];

  function translateSource(source, language) {
    if (language === "ja") return source;
    const exact = translations[language][source];
    if (exact) return exact;
    let match = /^(\d+)年\s*(\d+)月$/.exec(source);
    if (match) return language === "en" ? `${match[2]}/${match[1]}` : `${match[1]}年${match[2]}月`;
    match = /^(\d{1,2})月(\d{1,2})日\(([日月火水木金土])\)$/.exec(source);
    if (match) {
      const weekdayIndex = ["日", "月", "火", "水", "木", "金", "土"].indexOf(match[3]);
      if (language === "en") return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(match[1]) - 1]} ${match[2]} (${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekdayIndex]})`;
      return `${match[1]}月${match[2]}日（星期${["日", "一", "二", "三", "四", "五", "六"][weekdayIndex]}）`;
    }
    match = /^\+(\d+)件$/.exec(source);
    if (match) return language === "en" ? `+${match[1]} more` : `+${match[1]} 项`;
    match = /^(\d+)件の予定を作成しました。$/.exec(source);
    if (match) return language === "en" ? `Created ${match[1]} reminders.` : `已创建 ${match[1]} 条提醒。`;
    match = /^(\d+)件$/.exec(source);
    if (match) return language === "en" ? `${match[1]} items` : `${match[1]} 项`;
    match = /^(\d+) セッション$/.exec(source);
    if (match) return language === "en" ? `${match[1]} sessions` : `${match[1]} 个时段`;
    match = /^(\d+) 枚$/.exec(source);
    if (match) return language === "en" ? `${match[1]} cards` : `${match[1]} 张`;
    match = /^(\d+)枚$/.exec(source);
    if (match) return language === "en" ? `${match[1]} pages` : `${match[1]} 页`;
    match = /^(\d+)分(?:(\d+)秒)?$/.exec(source);
    if (match) return language === "en"
      ? `${match[1]} min${match[2] ? ` ${match[2]} sec` : ""}`
      : `${match[1]}分${match[2] ? `${match[2]}秒` : ""}`;
    match = /^(\d+)秒$/.exec(source);
    if (match) return language === "en" ? `${match[1]} sec` : `${match[1]}秒`;
    match = /^([\d,]+)円$/.exec(source);
    if (match) return `¥${match[1]}`;
    match = /^(\d+)人は([\d,]+)円、残り(\d+)人は([\d,]+)円です。$/.exec(source);
    if (match) return language === "en"
      ? `${match[1]} people pay ¥${match[2]}, and the remaining ${match[3]} pay ¥${match[4]}.`
      : `${match[1]}人支付¥${match[2]}，其余${match[3]}人支付¥${match[4]}。`;
    match = /^([\d.]+)\/([\d.]+)点（([\d.]+)%）$/.exec(source);
    if (match) return language === "en"
      ? `${match[1]} / ${match[2]} points (${match[3]}%)`
      : `${match[1]} / ${match[2]} 分（${match[3]}%）`;
    match = /^([\d.]+)% · (\d+)件$/.exec(source);
    if (match) return language === "en"
      ? `${match[1]}% · ${match[2]} tests`
      : `${match[1]}% · ${match[2]} 次`;
    match = /^期限: (.+)$/.exec(source);
    if (match) return language === "en" ? `Due: ${match[1]}` : `截止：${match[1]}`;
    match = /^提出日: (.+)$/.exec(source);
    if (match) return language === "en" ? `Due: ${match[1]}` : `截止日期：${match[1]}`;
    match = /^完了: (.+)$/.exec(source);
    if (match) return language === "en" ? `Completed: ${match[1]}` : `完成：${match[1]}`;
    match = /^処理に失敗しました: (.+)$/.exec(source);
    if (match) return language === "en" ? `Could not complete the action: ${match[1]}` : `操作失败：${match[1]}`;
    match = /^(\d+)コマ$/.exec(source);
    if (match) return language === "en" ? `Period ${match[1]}` : `第 ${match[1]} 节`;
    match = /^(\d+)行目の列数がヘッダーと一致しません。$/.exec(source);
    if (match) return language === "en" ? `Row ${match[1]} has a different number of columns than the header.` : `第 ${match[1]} 行的列数与标题行不一致。`;
    match = /^(\d+)行目の校時は normal \/ short \/ test のいずれかで指定してください。$/.exec(source);
    if (match) return language === "en" ? `Row ${match[1]} must use normal, short, or test as the mode.` : `第 ${match[1]} 行的校时必须填写 normal、short 或 test。`;
    match = /^(\d+)行目の名称が空です。$/.exec(source);
    if (match) return language === "en" ? `The name is empty on row ${match[1]}.` : `第 ${match[1]} 行的名称为空。`;
    match = /^(\d+)行目の時刻が不正です。開始時刻・終了時刻をHH:MM形式で指定してください。$/.exec(source);
    if (match) return language === "en" ? `Invalid time on row ${match[1]}. Use HH:MM for the start and end times.` : `第 ${match[1]} 行的时间无效。请使用 HH:MM 格式。`;
    match = /^チャイムまで: (\d+)秒$/.exec(source);
    if (match) return language === "en" ? `Bell in: ${match[1]}s` : `距离铃声：${match[1]} 秒`;
    match = /^(.+)を削除$/.exec(source);
    if (match) return language === "en" ? `Delete ${match[1]}` : `删除${match[1]}`;
    match = /^「(.+)」を保存しました。$/.exec(source);
    if (match) return language === "en" ? `Saved "${match[1]}".` : `已保存“${match[1]}”。`;
    match = /^「(.+)」を読み込みました。(?:次回起動時から反映されます。|時間割に反映しました。)$/.exec(source);
    if (match) return language === "en" ? `Loaded "${match[1]}" and applied it to the timetable.` : `已加载“${match[1]}”并应用到课程表。`;
    match = /^CSVから(\d+)件追加しました（(.+)）。$/.exec(source);
    if (match) {
      const summary = match[2]
        .replaceAll("通常校時", language === "en" ? "Regular" : "常规")
        .replaceAll("短縮校時", language === "en" ? "Shortened" : "缩短")
        .replaceAll("テスト校時", language === "en" ? "Exam" : "考试")
        .replaceAll("件", language === "en" ? " items" : " 项");
      return language === "en" ? `Added ${match[1]} timetable entries from CSV (${summary}).` : `已从 CSV 添加 ${match[1]} 项课时（${summary}）。`;
    }
    match = /^CSVを読み込めませんでした: (.+)$/.exec(source);
    if (match) return language === "en" ? `Could not read CSV: ${translateSource(match[1], language)}` : `无法读取 CSV：${translateSource(match[1], language)}`;
    match = /^次: (.+) \((.+)〜\)$/.exec(source);
    if (match) return language === "en" ? `Next: ${translateSource(match[1], language)} (${match[2]})` : `下一节：${translateSource(match[1], language)}（${match[2]}）`;
    return source;
  }

  function translateTextNode(node, language) {
    const current = node.nodeValue;
    const state = sourceValues.get(node);
    const source = state && current === state.translated ? state.source : current;
    if (!source.trim()) {
      sourceValues.set(node, { source, translated: current });
      return;
    }
    const leading = source.match(/^\s*/)[0];
    const trailing = source.match(/\s*$/)[0];
    const content = source.slice(leading.length, source.length - trailing.length || undefined);
    const translated = `${leading}${translateSource(content, language)}${trailing}`;
    if (current !== translated) node.nodeValue = translated;
    sourceValues.set(node, { source, translated });
  }

  function translateAttribute(element, name, language) {
    const current = element.getAttribute(name);
    const states = attributeSources.get(element) || new Map();
    const state = states.get(name);
    const source = state && current === state.translated ? state.source : current;
    const translated = translateSource(source, language);
    if (current !== translated) element.setAttribute(name, translated);
    states.set(name, { source, translated });
    attributeSources.set(element, states);
  }

  function translateNode(node, language) {
    if (node.nodeType === Node.TEXT_NODE) {
      translateTextNode(node, language);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    translatableAttributes.forEach((attribute) => {
      if (node.hasAttribute(attribute)) translateAttribute(node, attribute, language);
    });
    node.childNodes.forEach((child) => translateNode(child, language));
  }

  function browserLanguage() {
    const browserValue = (navigator.language || "").toLowerCase();
    if (browserValue.startsWith("zh")) return "zh";
    if (browserValue.startsWith("en")) return "en";
    return "ja";
  }

  const selector = document.querySelector("[data-language-selector]");
  if (!selector) return;
  let language = localStorage.getItem(languageKey);
  if (!supportedLanguages.includes(language)) language = browserLanguage();

  function applyLanguage(nextLanguage) {
    if (!supportedLanguages.includes(nextLanguage)) return;
    language = nextLanguage;
    localStorage.setItem(languageKey, language);
    document.documentElement.lang = language;
    selector.value = language;
    translateNode(document.documentElement, language);
    document.dispatchEvent(new CustomEvent("ju-tools-language-change", { detail: { language } }));
  }

  selector.addEventListener("change", () => applyLanguage(selector.value));
  applyLanguage(language);

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === "characterData") {
        translateTextNode(mutation.target, language);
      } else if (mutation.type === "attributes") {
        translateAttribute(mutation.target, mutation.attributeName, language);
      } else {
        mutation.addedNodes.forEach((node) => translateNode(node, language));
      }
    });
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: translatableAttributes
  });
})();
