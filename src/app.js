const SOUND_FILES = {
  click: "",
  good: "",
  bad: "",
  finish: "",
};

const games = [
  {
    id: "words",
    title: "ことばコレクター",
    subject: "国語・観察",
    players: "1-40人",
    time: "5-15分",
    grade: "2年生以上",
    text: "教室や単元のテーマから言葉を集め、使った頭文字をぬっていきます。",
  },
  {
    id: "shapes",
    title: "かたちペアハンター",
    subject: "算数・図形",
    players: "1-4人",
    time: "5-10分",
    grade: "3年生以上",
    text: "見た目ではなく、穴・部品・線の特徴が同じペアを探します。",
  },
  {
    id: "sandwich",
    title: "サンドイッチすごろく",
    subject: "算数・計画",
    players: "2-4人",
    time: "10-20分",
    grade: "2年生以上",
    text: "サイコロで材料を集め、レシピを完成させるパス＆プレイ型ゲームです。",
  },
];

const kana = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ".split("");
const ingredients = ["パン", "たまご", "トマト", "チーズ", "レタス"];
const playerColors = ["#E96B5A", "#2F80C8", "#43A66B", "#8D78C8"];

const state = {
  activeGame: "words",
  sound: true,
  words: {
    theme: "教室にあるもの",
    items: [],
    input: "",
  },
  shapes: newShapeState(),
  sandwich: newSandwichState(3),
};

const app = document.querySelector("#app");

class SoundBox {
  constructor(files) {
    this.files = files;
    this.cache = {};
    this.ctx = null;
  }

  play(name) {
    if (!state.sound) return;
    const src = this.files[name];
    if (src) {
      this.cache[name] ||= new Audio(src);
      this.cache[name].currentTime = 0;
      this.cache[name].play().catch(() => this.beep(name));
      return;
    }
    this.beep(name);
  }

  beep(name) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx ||= new AudioContext();
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const map = {
      click: [520, 0.055],
      good: [880, 0.13],
      bad: [170, 0.16],
      finish: [660, 0.22],
    };
    const [freq, duration] = map[name] || map.click;
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }
}

const sound = new SoundBox(SOUND_FILES);

function render() {
  const active = games.find((game) => game.id === state.activeGame);
  app.innerHTML = `
    <main class="app-shell">
      <header class="topbar">
        <div class="brand">
          <div class="logo" aria-hidden="true"><div class="logo-grid"></div></div>
          <div>
            <h1>神教材ボードゲームラボ</h1>
            <p class="subtitle">小学校の授業で使える、ドット絵風の学習ゲーム集</p>
          </div>
        </div>
        <div class="toolbar">
          <button class="icon-button" data-action="toggleSound" title="音のオン・オフ">${state.sound ? "♪" : "×"}</button>
          <button class="pixel-button" data-action="resetGame">リセット</button>
        </div>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <h2>${active.title}</h2>
          <p>${active.text} 端末を1台だけ使うパス＆プレイでも、電子黒板に映して全体活動でも使えます。</p>
        </div>
        <div class="pixel-scene" aria-hidden="true">
          <div class="pixel-kid"></div>
          <div class="pixel-kid two"></div>
        </div>
      </section>

      <section class="game-grid" aria-label="ゲーム選択">
        ${games.map(renderGameCard).join("")}
      </section>

      <section class="game-area">
        ${renderActiveGame()}
      </section>

      <p class="footer-note">公開時の注意: 既存ゲームの名称・カード構成・画像をそのまま使わず、授業用オリジナルとして展開しています。効果音素材を追加した場合は README と CREDITS に出典を残してください。</p>
    </main>
  `;
}

function renderGameCard(game) {
  return `
    <button class="game-card ${game.id === state.activeGame ? "active" : ""}" data-game="${game.id}">
      <h3>${game.title}</h3>
      <p>${game.text}</p>
      <div class="meta-row">
        <span class="tag">${game.subject}</span>
        <span class="tag">${game.players}</span>
        <span class="tag">${game.time}</span>
        <span class="tag">${game.grade}</span>
      </div>
    </button>
  `;
}

function renderActiveGame() {
  if (state.activeGame === "words") return renderWords();
  if (state.activeGame === "shapes") return renderShapes();
  return renderSandwich();
}

function renderWords() {
  const used = new Set(state.words.items.map((item) => item.head));
  const score = state.words.items.reduce((sum, item) => sum + item.score, 0);
  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h2>ことばコレクター</h2>
          <p class="subtitle">テーマに合う言葉を集めます。同じ頭文字ばかりにせず、広く観察すると高得点です。</p>
        </div>
        <div class="stats">
          <div class="stat">語数 ${state.words.items.length}</div>
          <div class="stat">得点 ${score}</div>
          <div class="stat">文字 ${used.size}</div>
        </div>
      </div>
      <div class="split">
        <div>
          <label>
            <span class="subtitle">テーマ</span>
            <input class="text-input" data-input="theme" value="${escapeHtml(state.words.theme)}" />
          </label>
          <div class="chip-row">
            ${["教室にあるもの", "算数の言葉", "春を感じるもの", "町で見つけたもの", "物語に出てくるもの"].map((theme) => `
              <button class="chip" data-theme="${theme}">${theme}</button>
            `).join("")}
          </div>
          <div class="input-row">
            <input class="text-input" data-input="word" value="${escapeHtml(state.words.input)}" placeholder="見つけた言葉を入力" />
            <button class="pixel-button primary" data-action="addWord">追加</button>
          </div>
          <p class="footer-note">得点: 文字数 + 新しい頭文字なら5点。班ごとに1台で交代入力すると、短い帯活動になります。</p>
        </div>
        <div>
          <div class="kana-grid">
            ${kana.map((k) => `<div class="kana-cell ${used.has(k) ? "used" : ""}">${k}</div>`).join("")}
          </div>
          <div class="word-list" style="margin-top: 12px;">
            ${state.words.items.map((item, index) => `
              <div class="word-item">
                <span>${escapeHtml(item.word)}</span>
                <span>${item.score}点 <button class="chip" data-remove-word="${index}">消す</button></span>
              </div>
            `).join("") || `<p class="subtitle">まだ言葉がありません。</p>`}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderShapes() {
  const remaining = state.shapes.cards.filter((card) => !card.done).length;
  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h2>かたちペアハンター</h2>
          <p class="subtitle">同じ「タイプ」のカードを2枚選びます。色や文字にまどわされず、特徴を説明してからタップします。</p>
        </div>
        <div class="stats">
          <div class="stat">得点 ${state.shapes.score}</div>
          <div class="stat">残り ${remaining}</div>
          <div class="stat">ミス ${state.shapes.misses}</div>
        </div>
      </div>
      <div class="shape-board">
        ${state.shapes.cards.map((card, index) => `
          <button class="shape-card ${state.shapes.selected.includes(index) ? "selected" : ""} ${card.done ? "done" : ""}" data-shape="${index}">
            <div class="shape-icon" style="--card-color:${card.color}">${card.symbol}</div>
            <div class="shape-note">${card.label}</div>
          </button>
        `).join("")}
      </div>
      <p class="footer-note">授業で使うときは「なぜ同じタイプだと思ったか」を言葉で説明してから選ぶと、図形の見方の共有につながります。</p>
    </div>
  `;
}

function renderSandwich() {
  const s = state.sandwich;
  const winner = s.players.find((player) => completedRecipes(player) >= 3);
  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h2>サンドイッチすごろく</h2>
          <p class="subtitle">材料を集めて3つのレシピ完成を目指します。1台の端末を順番に使います。</p>
        </div>
        <div class="toolbar">
          <select class="text-input" style="width:auto; min-height:44px;" data-player-count>
            ${[2,3,4].map((n) => `<option value="${n}" ${s.players.length === n ? "selected" : ""}>${n}人</option>`).join("")}
          </select>
          <button class="pixel-button primary" data-action="rollDice" ${winner ? "disabled" : ""}>サイコロ</button>
        </div>
      </div>
      <div class="board-wrap">
        <div class="sugoroku-board">
          ${s.board.map((space, index) => `
            <div class="space ${space.type}">
              <span>${space.label}</span>
              <div class="tokens">
                ${s.players.map((player, playerIndex) => player.pos === index ? `<span class="token" style="--token-color:${playerColors[playerIndex]}"></span>` : "").join("")}
              </div>
            </div>
          `).join("")}
        </div>
        <div class="player-panel">
          <div class="stats">
            <div class="stat">手番 ${s.players[s.turn].name}</div>
            <div class="stat">出目 ${s.lastRoll || "-"}</div>
            <div class="stat">周回 ${s.round}</div>
          </div>
          ${winner ? `<div class="footer-note"><strong>${winner.name}の勝ち！</strong> 完成したレシピを説明してから、もう一度遊びましょう。</div>` : ""}
          ${s.players.map((player, index) => renderPlayer(player, index)).join("")}
          <div class="log">
            ${s.log.map((line) => `<p>${line}</p>`).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPlayer(player, index) {
  return `
    <div class="player-card ${state.sandwich.turn === index ? "active" : ""}">
      <h3><span class="token" style="--token-color:${playerColors[index]}; display:inline-block; vertical-align:middle;"></span> ${player.name} 完成 ${completedRecipes(player)}/3</h3>
      <div class="ingredient-row">
        ${ingredients.map((name) => `<div class="ingredient">${name}<br>${player.items[name] || 0}</div>`).join("")}
      </div>
      <div class="recipe">${player.recipes.map((recipe) => `${recipe.name}: ${recipe.need.join("・")} ${isRecipeDone(player, recipe) ? "OK" : ""}`).join("<br>")}</div>
    </div>
  `;
}

function newShapeState() {
  const base = [
    ["穴1", "□", "穴が1つ", "#FFD45A"],
    ["穴1", "日", "穴が1つ", "#8FD3E8"],
    ["穴2", "田", "穴が2つ", "#E96B5A"],
    ["穴2", "品", "穴が2つ", "#43A66B"],
    ["線3", "Y", "線が3本", "#8D78C8"],
    ["線3", "大", "線が3本", "#FFD45A"],
    ["点4", "※", "点が4つ", "#FFF0B8"],
    ["点4", "✣", "点が4つ", "#8FD3E8"],
    ["分離2", "二", "分かれ2つ", "#8D78C8"],
    ["分離2", "：", "分かれ2つ", "#FFF0B8"],
    ["輪0", "C", "穴なし", "#43A66B"],
    ["輪0", "く", "穴なし", "#8FD3E8"],
  ];
  return {
    score: 0,
    misses: 0,
    selected: [],
    cards: shuffle(base.map(([type, symbol, label, color], id) => ({ id, type, symbol, label, color, done: false }))),
  };
}

function newSandwichState(count) {
  const recipes = [
    { name: "朝ごはんサンド", need: ["パン", "たまご", "レタス"] },
    { name: "赤いサンド", need: ["パン", "トマト", "チーズ"] },
    { name: "もりもりサンド", need: ["パン", "たまご", "トマト", "チーズ", "レタス"] },
  ];
  const board = [
    { type: "start", label: "スタート" },
    { type: "ingredient", label: "パン", item: "パン" },
    { type: "ingredient", label: "たまご", item: "たまご" },
    { type: "event", label: "もう1回" },
    { type: "ingredient", label: "トマト", item: "トマト" },
    { type: "bonus", label: "好きな材料" },
    { type: "ingredient", label: "チーズ", item: "チーズ" },
    { type: "event", label: "1つ交換" },
    { type: "ingredient", label: "レタス", item: "レタス" },
    { type: "ingredient", label: "パン", item: "パン" },
    { type: "event", label: "ひと休み" },
    { type: "ingredient", label: "たまご", item: "たまご" },
    { type: "bonus", label: "好きな材料" },
    { type: "ingredient", label: "トマト", item: "トマト" },
    { type: "ingredient", label: "チーズ", item: "チーズ" },
    { type: "event", label: "2マス進む" },
    { type: "ingredient", label: "レタス", item: "レタス" },
    { type: "bonus", label: "パン屋さん" },
  ];
  const players = Array.from({ length: count }, (_, index) => ({
    name: `${index + 1}班`,
    pos: 0,
    items: Object.fromEntries(ingredients.map((item) => [item, 0])),
    recipes,
  }));
  return {
    board,
    players,
    turn: 0,
    lastRoll: 0,
    round: 1,
    log: ["サイコロをふって、材料を集めよう。"],
  };
}

function addWord() {
  const word = normalizeWord(state.words.input);
  if (!word) return;
  if (state.words.items.some((item) => item.word === word)) {
    sound.play("bad");
    return;
  }
  const head = firstKana(word);
  const isNewHead = !state.words.items.some((item) => item.head === head);
  const score = [...word].length + (isNewHead ? 5 : 0);
  state.words.items.unshift({ word, head, score });
  state.words.input = "";
  sound.play("good");
  render();
}

function selectShape(index) {
  const shapeState = state.shapes;
  const card = shapeState.cards[index];
  if (!card || card.done || shapeState.selected.includes(index)) return;
  shapeState.selected.push(index);
  sound.play("click");
  if (shapeState.selected.length === 2) {
    const [a, b] = shapeState.selected.map((i) => shapeState.cards[i]);
    if (a.type === b.type) {
      a.done = true;
      b.done = true;
      shapeState.score += 10;
      shapeState.selected = [];
      sound.play(shapeState.cards.every((c) => c.done) ? "finish" : "good");
    } else {
      shapeState.misses += 1;
      sound.play("bad");
      setTimeout(() => {
        shapeState.selected = [];
        render();
      }, 520);
    }
  }
  render();
}

function rollDice() {
  const s = state.sandwich;
  const player = s.players[s.turn];
  const roll = Math.ceil(Math.random() * 6);
  s.lastRoll = roll;
  movePlayer(player, roll);
  applySpace(player, s.board[player.pos], s);
  if (completedRecipes(player) >= 3) {
    s.log.unshift(`${player.name}が3つのレシピを完成！`);
    sound.play("finish");
  } else {
    s.turn = (s.turn + 1) % s.players.length;
    if (s.turn === 0) s.round += 1;
    sound.play("good");
  }
  s.log = s.log.slice(0, 8);
  render();
}

function movePlayer(player, steps) {
  const boardLength = state.sandwich.board.length;
  player.pos = (player.pos + steps) % boardLength;
}

function applySpace(player, space, s) {
  if (space.item) {
    player.items[space.item] += 1;
    s.log.unshift(`${player.name}: ${space.item}を1つゲット。`);
    return;
  }
  if (space.label === "好きな材料") {
    const least = ingredients.slice().sort((a, b) => player.items[a] - player.items[b])[0];
    player.items[least] += 1;
    s.log.unshift(`${player.name}: 好きな材料として${least}を選んだ。`);
    return;
  }
  if (space.label === "パン屋さん") {
    player.items["パン"] += 2;
    s.log.unshift(`${player.name}: パンを2つもらった。`);
    return;
  }
  if (space.label === "もう1回") {
    s.turn = (s.turn + s.players.length - 1) % s.players.length;
    s.log.unshift(`${player.name}: もう1回できる。`);
    return;
  }
  if (space.label === "2マス進む") {
    movePlayer(player, 2);
    applySpace(player, s.board[player.pos], s);
    return;
  }
  if (space.label === "1つ交換") {
    const most = ingredients.slice().sort((a, b) => player.items[b] - player.items[a])[0];
    const least = ingredients.slice().sort((a, b) => player.items[a] - player.items[b])[0];
    if (player.items[most] > 0 && most !== least) {
      player.items[most] -= 1;
      player.items[least] += 1;
      s.log.unshift(`${player.name}: ${most}を${least}に交換。`);
    } else {
      s.log.unshift(`${player.name}: 交換はなし。`);
    }
    return;
  }
  s.log.unshift(`${player.name}: ひと休み。`);
}

function completedRecipes(player) {
  return player.recipes.filter((recipe) => isRecipeDone(player, recipe)).length;
}

function isRecipeDone(player, recipe) {
  const counts = {};
  recipe.need.forEach((item) => {
    counts[item] = (counts[item] || 0) + 1;
  });
  return Object.entries(counts).every(([item, count]) => player.items[item] >= count);
}

function resetGame() {
  if (state.activeGame === "words") state.words = { theme: "教室にあるもの", items: [], input: "" };
  if (state.activeGame === "shapes") state.shapes = newShapeState();
  if (state.activeGame === "sandwich") state.sandwich = newSandwichState(state.sandwich.players.length);
  sound.play("click");
  render();
}

function normalizeWord(value) {
  return value.trim().replace(/\s+/g, "");
}

function firstKana(word) {
  const first = [...word][0] || "";
  const map = {
    ア: "あ", イ: "い", ウ: "う", エ: "え", オ: "お",
    カ: "か", キ: "き", ク: "く", ケ: "け", コ: "こ",
    サ: "さ", シ: "し", ス: "す", セ: "せ", ソ: "そ",
    タ: "た", チ: "ち", ツ: "つ", テ: "て", ト: "と",
    ナ: "な", ニ: "に", ヌ: "ぬ", ネ: "ね", ノ: "の",
    ハ: "は", ヒ: "ひ", フ: "ふ", ヘ: "へ", ホ: "ほ",
    マ: "ま", ミ: "み", ム: "む", メ: "め", モ: "も",
    ヤ: "や", ユ: "ゆ", ヨ: "よ",
    ラ: "ら", リ: "り", ル: "る", レ: "れ", ロ: "ろ", ワ: "わ",
  };
  return map[first] || first;
}

function shuffle(array) {
  const next = array.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

app.addEventListener("click", (event) => {
  const gameButton = event.target.closest("[data-game]");
  if (gameButton) {
    state.activeGame = gameButton.dataset.game;
    sound.play("click");
    render();
    return;
  }

  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "toggleSound") {
    state.sound = !state.sound;
    render();
    return;
  }
  if (action === "resetGame") resetGame();
  if (action === "addWord") addWord();
  if (action === "rollDice") rollDice();

  const theme = event.target.closest("[data-theme]")?.dataset.theme;
  if (theme) {
    state.words.theme = theme;
    sound.play("click");
    render();
  }

  const removeWord = event.target.closest("[data-remove-word]")?.dataset.removeWord;
  if (removeWord !== undefined) {
    state.words.items.splice(Number(removeWord), 1);
    sound.play("click");
    render();
  }

  const shape = event.target.closest("[data-shape]")?.dataset.shape;
  if (shape !== undefined) selectShape(Number(shape));
});

app.addEventListener("input", (event) => {
  if (event.target.matches('[data-input="theme"]')) state.words.theme = event.target.value;
  if (event.target.matches('[data-input="word"]')) state.words.input = event.target.value;
});

app.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.matches('[data-input="word"]')) addWord();
});

app.addEventListener("change", (event) => {
  if (event.target.matches("[data-player-count]")) {
    state.sandwich = newSandwichState(Number(event.target.value));
    sound.play("click");
    render();
  }
});

render();
