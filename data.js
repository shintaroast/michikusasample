// ミチクサ — ダミーデータ（Notion「ダミーコンテンツ集」より。人物・店・書名はすべて架空）
const IMG = n => `assets/${n}.jpg`;

const USERS = {
  me:       { av:'av_me', name:'みさき', id:'misaki_t', bio:'本とコーヒーと、帰り道の写真。ゆっくり話せるひとを探しています。', tags:['読書','コーヒー','散歩と写真'], color:'#F3D9A8' },
  shiori:   { av:'av_a', name:'栞', id:'shiori_books', bio:'毎晩10ページだけ読む人。感想は短めです。', tags:['読書','文具','純喫茶'], color:'#D7E4DC', excerpt:'付箋を貼りすぎた本は、結局どこも大事だった。', following:86, mutual:3, followsMe:true },
  yuzu:     { av:'av_d', name:'朝比奈ゆず', id:'yuzu_asahina', bio:'豆と器の話をしています。', tags:['コーヒー','手しごと'], color:'#F0DCC4', excerpt:'深煎りに変えて1週間。朝いちばんの楽しみに。', following:142, mutual:2, followsMe:true },
  midori:   { av:'av_flowers', name:'みどり荘', id:'midori_so', bio:'ベランダ6㎡で野菜と花を育てています。', tags:['植物','料理'], color:'#D5E6C8', excerpt:'バジルが元気すぎて、毎日ジェノベーゼ。', following:64, mutual:1 },
  minato:   { av:'av_b', name:'湊', id:'minato_walk', bio:'休日は同じ道を撮り歩く。', tags:['散歩と写真','旅','登山'], color:'#CFDCE6', excerpt:'夕方の逆光で撮ると、ふつうの電柱もきれい。', following:51, mutual:4, followsMe:true },
  yofukashi:{ av:'av_c', name:'夜更かしシネマ', id:'yofukashi_cine', bio:'寝る前の1本の記録。', tags:['映画','読書'], color:'#D9D3E6', excerpt:'静かな映画を観たあと、電気をつけられなかった。', following:203, mutual:1 },
  kamimono: { av:'av_boardwalk', name:'紙ものすき', id:'kamimono_suki', bio:'手帳とインクと、うれしかったこと。', tags:['文具','手しごと'], color:'#EBD5D0', excerpt:'万年筆のインクを替えたら、字が少しやさしく。', following:77, mutual:2 },
  shumatsu: { av:'av_mountain', name:'週末ごはん', id:'shumatsu_gohan', bio:'日曜の作り置きを、欲張らずに。', tags:['料理'], color:'#EFE2C2', excerpt:'今週の作り置きは3品だけにした。', following:39, mutual:0 },
  nagi:     { av:'av_cat', name:'凪', id:'nagi_cat', bio:'猫と本と、ときどき昼寝。', tags:['猫との暮らし','読書'], color:'#E2E2DA', excerpt:'本を開くと必ず膝に乗ってくる。', following:58, mutual:3, followsMe:true },
  haru:     { av:'av_city', name:'はる', id:'haru_study', bio:'1日15分の勉強記録。', tags:['勉強','文具'], color:'#DCE6EE', excerpt:'資格の勉強、1日15分だけ。今日で30日目。', following:12, mutual:0 },
  koharu:   { av:'av_sunset', name:'小春日和', id:'koharu_biyori', bio:'ひとりで入れる喫茶店を探しています。', tags:['純喫茶','コーヒー','散歩と写真'], color:'#F2E3CF', excerpt:'ひとりで入りやすい喫茶店、どこを見ますか？', following:95, mutual:2, private:true },
  kissa:    { av:'av_waterfall', name:'喫茶メモ', id:'kissa_memo', bio:'行った店を1行ずつ残しています。', tags:['純喫茶','コーヒー'], color:'#E6D6C6', following:44, mutual:1 },
  hoshizora:{ av:'av_cliff', name:'ほしぞら文庫', id:'hoshizora_bunko', bio:'読んだ本の余韻を、ひとことだけ。', tags:['読書'], color:'#D3DBEA', following:31, mutual:0 },
  coffeenote:{ av:'av_d', name:'珈琲ノート', id:'coffee_note', bio:'ハンドドリップの記録。', tags:['コーヒー'], color:'#E5D4C0', following:66, mutual:1 },
  mado:     { av:'av_flowers', name:'緑の窓辺', id:'midori_no_mado', bio:'多肉と観葉植物。', tags:['植物'], color:'#D2E3D0', following:48, mutual:0 },
  yururi:   { av:'av_boardwalk', name:'ゆるり散歩', id:'yururi_sanpo', bio:'地図を見ずに歩く日の写真。', tags:['散歩と写真','旅'], color:'#D8E2D2', following:27, mutual:1 },
};

// オンボーディング：おすすめフォロー候補（8件）
const SUGGEST = ['shiori','yuzu','minato','midori','yofukashi','kamimono','nagi','koharu'];

const INTERESTS = [
  { cat:'暮らし', items:['コーヒー','料理','植物','猫との暮らし','手しごと'] },
  { cat:'本と学び', items:['読書','文具','勉強','語学'] },
  { cat:'外に出る', items:['散歩と写真','登山','旅','キャンプ','純喫茶','温泉'] },
  { cat:'カルチャー', items:['映画','音楽','ゲーム','美術館','アニメ'] },
];

const TOPICS = [
  { tag:'今日の一冊', cat:'読書', n:342, img:'p_flowers', posts:['p1','p12'] },
  { tag:'朝のコーヒー', cat:'暮らし', n:281, img:null, posts:['p2','r2'] },
  { tag:'ベランダ菜園', cat:'植物', n:196, img:null, posts:['p3','r3'] },
  { tag:'週末の散歩道', cat:'散歩と写真', n:174, img:'p_boardwalk', posts:['p4','p11'] },
  { tag:'ひとり映画の感想', cat:'映画', n:158, img:'p_city', posts:['p5'] },
  { tag:'手帳の使い方', cat:'文具', n:121, img:null, posts:['p6'] },
  { tag:'作り置きの日', cat:'料理', n:97, img:null, posts:['p7'] },
  { tag:'純喫茶めぐり', cat:'散歩と写真', n:64, img:null, posts:['p10'] },
];

// scope: all=みんな / followers=フォロワー / following=フォロー中のひと
let POSTS = [
  { id:'n1', u:'shiori', t:'たった今', text:'付箋を貼りすぎた本は、結局どこも大事だった。', tags:['今日の一冊'], replies:2, scope:'all', fresh:true },
  { id:'n2', u:'minato', t:'1分前', text:'雨上がりの木道。手すりがまだ光っていた。', tags:['週末の散歩道'], img:['p_boardwalk'], replies:0, scope:'followers', fresh:true },
  { id:'p1', u:'shiori', t:'12分前', text:'読み終わるのが惜しくて、最後の20ページを3日かけて読んでいる。こういう本に出会えた日は、一日が少し丁寧になる。', tags:['今日の一冊'], replies:18, scope:'all' },
  { id:'p2', u:'yuzu', t:'31分前', text:'深煎りに変えて1週間。苦いのが苦手だったはずなのに、いまは朝いちばんの楽しみになっている。好みって変わるものですね。', tags:['朝のコーヒー'], replies:24, scope:'all' },
  { id:'p3', u:'midori', t:'1時間前', text:'去年の秋に植えた球根のこと、すっかり忘れていた。気づいたらベランダいっぱいに咲いていて、ちょっと誇らしい。', tags:['ベランダ菜園'], img:['p_flowers'], replies:31, scope:'all' },
  { id:'p4', u:'minato', t:'2時間前', text:'駅から家まで、あえて遠回りしてみた。山あいの集落と、知らない滝と、古い木のベンチがあった。春にまた来たい。', tags:['週末の散歩道'], img:['p_waterfall','p_mountain','p_cliff'], replies:12, scope:'followers' },
  { id:'p5', u:'yofukashi', t:'3時間前', text:'静かな映画を観たあと、しばらく電気をつけられなかった。誰かと感想を話したいけれど、いまはこのまま置いておきたい気持ちも。', tags:['ひとり映画の感想'], replies:40, scope:'all' },
  { id:'p6', u:'kamimono', t:'4時間前', text:'手帳は「予定」より「うれしかったこと」を書く場所にしたら、続くようになった。今日は帰り道の金木犀。', tags:['手帳の使い方'], replies:27, scope:'all' },
  { id:'p7', u:'shumatsu', t:'5時間前', text:'日曜の作り置き、今週は3品だけにした。きんぴら、卵焼き、ひじきの煮物。欲張らないほうが続く。', tags:['作り置きの日'], replies:15, scope:'all' },
  { id:'p8', u:'nagi', t:'6時間前', text:'うちの猫が、私が本を開くと必ず膝に乗ってくる。読書の邪魔なのに、どかせない。', tags:['猫との暮らし'], img:['p_cat'], replies:52, scope:'all' },
  { id:'p9', u:'haru', t:'昨日', text:'資格の勉強、1日15分だけ。続いて今日で30日目。誰にも言わず静かに続けて、ここにだけ書いておく。', tags:['勉強の記録'], replies:36, scope:'followers' },
  { id:'p10', u:'koharu', t:'昨日', text:'質問です。ひとりで入りやすい喫茶店を選ぶとき、どこを見ますか？　メニューの数、席の配置、店の外観…みなさんの基準が知りたい。', tags:['純喫茶めぐり'], replies:63, scope:'following' },
  { id:'p11', u:'minato', t:'2日前', text:'夕方の逆光で撮ると、ふつうの海岸線もきれいに見える。', tags:['週末の散歩道'], img:['p_sunset'], replies:9, scope:'all' },
  { id:'p12', u:'shiori', t:'11月13日', when:'午後3:12 ・ 11月13日', text:'毎晩10ページだけ読む、と決めてから半年が経った。以前は「まとめて読めない日は読まない日」になっていたけれど、10ページなら歯を磨くくらいの軽さで始められる。今夜読んだのは、主人公が初めて嘘をつく場面。たった2行なのに、そこだけ何度も戻って読んでしまった。', tags:['今日の一冊','毎晩10ページ'], replies:6, scope:'following' },
  { id:'k1', u:'kissa', t:'2日前', text:'窓際の席に座ると、午後の光が珈琲の表面にだけ当たる。この店に通う理由はたぶんそれだけ。', tags:['純喫茶めぐり'], replies:8, scope:'all' },
  // おすすめ（理由ラベル付き）
  { id:'r1', u:'hoshizora', t:'40分前', reason:'読書が好きなあなたへ', text:'本を読んだあとの余韻って、感想にしなくてもいいと思っている。ただ、あの一文を思い出すだけで十分。', tags:['今日の一冊'], replies:11, scope:'all' },
  { id:'r2', u:'coffeenote', t:'1時間前', reason:'コーヒーが好きなあなたへ', text:'ハンドドリップ、湯を注ぐ速さを半分にしたら味が丸くなった。', tags:['朝のコーヒー'], replies:7, scope:'all' },
  { id:'r3', u:'mado', t:'2時間前', reason:'植物が好きなあなたへ', text:'多肉が徒長したのは、愛が足りないのではなく日光が足りなかっただけ。', tags:['ベランダ菜園'], replies:5, scope:'all' },
  { id:'r4', u:'yururi', t:'3時間前', reason:'散歩と写真が好きなあなたへ', text:'地図を見ずに歩いた日の写真は、少しだけ構図がゆるい。', tags:['週末の散歩道'], img:['p_cliff'], replies:4, scope:'all' },
  { id:'r5', u:'kissa', t:'5時間前', reason:'つながりの近いひとが話しています', text:'今日は誰とも話さなかったけれど、ここの投稿を読んで少しだけ笑った。', tags:[], replies:13, scope:'followers' },
  // 自分の投稿
  { id:'m1', u:'me', t:'3時間前', text:'最近、寝る前に10ページだけ本を読むようにしています。歯みがきくらいの軽さで始められるのがいい。', tags:['今日の一冊'], replies:2, likes:14, scope:'followers' },
  { id:'m2', u:'me', t:'2日前', text:'帰り道に寄り道して、海まで歩いた。夕方の光がいちばんきれいな時間でした。', tags:['週末の散歩道'], img:['p_sunset'], replies:5, likes:23, scope:'all' },
  { id:'m3', u:'me', t:'11月9日', text:'今日の一冊は短編集。通勤の20分でちょうど一編読める。', tags:['今日の一冊'], replies:1, likes:9, scope:'followers' },
];

const COMMENTS = {
  p12: [
    { id:'c1', u:'yofukashi', t:'2時間前', text:'10ページ、いい決め方ですね。私は映画で同じことをして「1日1本」から「週1本」に落ち着きました。' },
    { id:'c2', u:'nagi', t:'2時間前', text:'「歯を磨くくらいの軽さ」で笑いました。たしかにそれなら続けられそう。',
      kids:[{ id:'c3', u:'shiori', t:'1時間前', text:'続けるコツは、読めなかった日を数えないことでした。' }] },
    { id:'c4', u:'koharu', t:'1時間前', text:'その2行、気になります。タイトルだけ教えてもらえますか？',
      kids:[{ id:'c5', u:'shiori', t:'50分前', text:'ネタバレになるので、タイトルだけここに書きますね。『灯台守の手紙』です。' }] },
    { id:'c6', u:'minato', t:'40分前', text:'読んだ場面に戻るのも、読書の一部ですよね。' },
    { id:'c7', u:'me', t:'昨日', text:'その2行、気になります。', kids:[{ id:'c8', u:'shiori', t:'昨日', text:'続けるコツは、数えないことでした。' }] },
  ],
  m1: [
    { id:'mc1', u:'nagi', t:'2分前', text:'「歯みがきくらいの軽さ」で笑いました。たしかにそれなら続けられそう。' },
    { id:'mc2', u:'minato', t:'40分前', text:'読んだ場面に戻るのも、読書の一部ですよね。' },
  ],
  p4: [
    { id:'pc1', u:'yururi', t:'1時間前', text:'遠回りの日の写真、いいですね。滝の場所が気になります。' },
  ],
};

const MY_REPLIES = [
  { to:'shiori', post:'p12', text:'その2行、気になります。', t:'昨日' },
  { to:'minato', post:'p4', text:'私も遠回り、してみます。', t:'2日前' },
];

// 通知（あなた宛て＝返信・メンションのみ／つながり／お知らせ）
const NOTIFS = {
  you: [
    { id:'y1', g:'今日', u:'nagi', kind:'返信', text:'「歯みがきくらいの軽さ」で笑いました。たしかにそれなら続けられそう。', t:'2分前', post:'m1', cmt:'mc1', unread:true },
    { id:'y2', g:'今日', u:'minato', kind:'返信', text:'読んだ場面に戻るのも、読書の一部ですよね。', t:'40分前', post:'m1', cmt:'mc2', unread:true },
    { id:'y3', g:'昨日', u:'shiori', kind:'返信', text:'続けるコツは、数えないことでした。', t:'昨日', post:'p12', cmt:'c8', unread:false, thumb:null },
    { id:'y4', g:'今週', u:'koharu', kind:'メンション', text:'@misaki_t さんの帰り道の写真、いつも参考にしています。', t:'3日前', post:'p10', unread:false },
  ],
  conn: [
    { id:'f1', g:'今日', type:'follow', u:'yuzu', t:'1時間前', unread:true },
    { id:'f2', g:'今日', type:'request', u:'kissa', t:'3時間前', unread:true },
    { id:'f3', g:'昨日', type:'react', u:'midori', others:4, post:'m2', t:'昨日', unread:false },
    { id:'f4', g:'今週', type:'common', u:'midori', t:'2日前', unread:false },
  ],
  info: [
    { id:'i1', g:'今週', pin:true, title:'利用規約を改定します（12月1日から）', body:'返信範囲の設定に関する項目を追加しました。', t:'11月14日', unread:true },
    { id:'i2', g:'それ以前', title:'アプリを更新しました', body:'投稿の返信範囲を、投稿前にえらべるようになりました。', t:'11月10日' },
    { id:'i3', g:'それ以前', title:'安心して使うために', body:'通知のおやすみ時間を、22:00〜7:00に設定できます。', t:'11月6日' },
    { id:'i4', g:'それ以前', safety:true, title:'通報への対応結果', body:'11月2日にいただいた報告について、該当の投稿を非表示にしました。', t:'11月4日' },
  ],
};
