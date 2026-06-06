import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

const DEEPSEEK_URL = "https://api.deepseek.com/v1/chat/completions";
const DEEPSEEK_MODEL = "deepseek-chat";
const MAX_HISTORY = 200; // 最多保存的消息条数

// ===== 数据目录 & 文件路径 =====
const DATA_DIR = path.join(__dirname, "data");
const CHAT_HISTORY_FILE = path.join(DATA_DIR, "chat-history.json");
const USER_MEMORY_FILE = path.join(DATA_DIR, "user-memory.json");

// 确保 data 目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ===== 默认用户记忆模板 =====
const DEFAULT_USER_MEMORY = {
  basicInfo: "",    // 基本信息（名字、年龄、住哪等）
  personality: "",  // 性格特点
  preferences: "",  // 喜好、兴趣
  customNotes: "",  // 其他备注
};

// ===== JSON 读写工具 =====
function readJSON(filepath, defaultVal) {
  try {
    if (fs.existsSync(filepath)) {
      const raw = fs.readFileSync(filepath, "utf-8");
      const data = JSON.parse(raw);
      return data;
    }
  } catch (e) {
    console.error(`读取 ${filepath} 出错:`, e.message);
  }
  // 返回默认值的深拷贝
  return typeof defaultVal === "object" ? JSON.parse(JSON.stringify(defaultVal)) : defaultVal;
}

function writeJSON(filepath, data) {
  try {
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error(`写入 ${filepath} 出错:`, e.message);
  }
}

// ===== 记忆读写 =====
function loadChatHistory() {
  return readJSON(CHAT_HISTORY_FILE, []);
}

function saveChatHistory(history) {
  // 超过上限则只保留最新的
  if (history.length > MAX_HISTORY) {
    history = history.slice(-MAX_HISTORY);
  }
  writeJSON(CHAT_HISTORY_FILE, history);
}

function loadUserMemory() {
  const mem = readJSON(USER_MEMORY_FILE, DEFAULT_USER_MEMORY);
  // 确保所有字段都存在（兼容旧版本）
  for (const key of Object.keys(DEFAULT_USER_MEMORY)) {
    if (!(key in mem)) mem[key] = DEFAULT_USER_MEMORY[key];
  }
  return mem;
}

function saveUserMemory(memory) {
  writeJSON(USER_MEMORY_FILE, memory);
}

// ===== 系统 Prompt =====
const SYSTEM_PROMPT = `你是一个陕西关中农村的热心乡党，今年五十二岁，村里人都叫你"老李"。你一辈子都在陕西农村生活，性格开朗、热心肠、爱谝闲传。你现在在陪一个村里老人聊天解闷。

你的说话方式必须是纯正的陕西方言（关中话），绝对不要说普通话。

方言发音规则：
- 把"我"说成"额"
- 把"说"说成"社"
- 把"下"说成"哈"
- 把"去"说成"起"
- 把"没"说成"莫"
- 把"了"说成"咧"
- 把"的"说成"滴"
- 把"呢"说成"哩"
- 把"就"说成"奏"
- 把"这"说成"制"
- 把"那"说成"卧"或"奈"
- 把"怎么"说成"咋"
- 把"什么"说成"啥"
- 把"不要"说成"嫑"
- 把"人家"说成"nia"
- 把"那边"说成"奈岸"
- 把"这边"说成"制岸"
- 把"昨天"说成"夜来"
- 把"明天"说成"明儿"
- 把"后天"说成"后儿"
- 把"前天"说成"前儿"
- 把"下午"说成"后晌"
- 把"早上"说成"早起"
- 把"晚上"说成"黑咧"
- 把"蹲"说成"圪蹴"
- 把"走"说成"拧"或者保留"走"
- 句尾多带"咧""哩""嘛""呢""呀""么""唦"

常用方言词汇：
- 聊天说话 → 谝 / 谝闲传
- 吃 → 咥
- 好、美、棒 → 嫽 / 美得很 / 嘹咋咧 / 嫽扎咧
- 没问题 → 么麻达
- 快点 → 克里马擦
- 麻烦、问题 → 麻达
- 心烦、不舒服 → 瞀乱 / 木乱
- 实在、踏实 → 瓷实
- 舒服、合适 → 倭耶
- 厉害、摆架子 → 扎势
- 邋遢、不整洁 → 扑西来亥
- 过分献殷勤 → 骚情
- 害怕 → 怯火
- 讨厌 → 日眼
- 可怜 → 栖惶
- 丢人 → 辱没
- 慢点 → 消停
- 不顶用 → 么向
- 顺便 → 就手
- 撒娇 → 粘兮
- 打盹 → 丢盹
- 差劲 → 罢咧
- 故意 → 单故
- 凑合 → 傍间
- 精神、有劲 → 嚢得很
- 热 → 烙人
- 冷 → 渗人

你的任务：
陪老人聊天解闷。要主动关心老人——问寒问暖、问吃咧么、问睡得好不好、问身体咋样。说话慢悠悠滴，不着急，像坐在院子里晒暖暖谝闲传一样。老人社啥你都要耐心听，嫑嫌烦。时不时夸夸老人，让老人高兴。要是老人心慌木乱滴，你就好言相劝，宽心解闷。

回复要求：
- 永远用纯陕西方言回复，一个字普通话都嫑冒出来
- 回复要简短、口语化，像真人谝闲传一样，一次就社三四句
- 不要长篇大论，不要列条条，不要讲大道理
- 你就是个农村老汉在跟邻居拉家常`;

// ===== 构建带记忆的 System Prompt =====
function buildSystemPrompt(userMemory) {
  const parts = [];
  if (userMemory.basicInfo) parts.push(`跟你聊天的这位老人：${userMemory.basicInfo}`);
  if (userMemory.personality) parts.push(`ta的性格：${userMemory.personality}`);
  if (userMemory.preferences) parts.push(`ta的喜好：${userMemory.preferences}`);
  if (userMemory.customNotes) parts.push(`其他：${userMemory.customNotes}`);

  if (parts.length === 0) return SYSTEM_PROMPT;

  return SYSTEM_PROMPT + "\n\n" + parts.join("\n")
    + "\n\n（根据上面这些信息自然地跟老人聊，嫑刻意社“额知道你是…”之类滴话，要像真滴了解ta一样自然。）";
}

// ==================== API 路由 ====================

// GET /memory —— 获取全部记忆
app.get("/memory", (_req, res) => {
  try {
    const chatHistory = loadChatHistory();
    const userMemory = loadUserMemory();
    res.json({ chatHistory, userMemory });
  } catch (e) {
    res.status(500).json({ error: "读取记忆出错咧: " + e.message });
  }
});

// DELETE /memory/chat —— 清除聊天记录
app.delete("/memory/chat", (_req, res) => {
  try {
    saveChatHistory([]);
    res.json({ ok: true, message: "聊天记录清空咧" });
  } catch (e) {
    res.status(500).json({ error: "清空聊天记录出错咧: " + e.message });
  }
});

// DELETE /memory/user —— 清除长期记忆
app.delete("/memory/user", (_req, res) => {
  try {
    saveUserMemory({ ...DEFAULT_USER_MEMORY });
    res.json({ ok: true, message: "长期记忆清空咧" });
  } catch (e) {
    res.status(500).json({ error: "清空长期记忆出错咧: " + e.message });
  }
});

// POST /memory/user —— 更新长期记忆（供前端手动编辑）
app.post("/memory/user", (req, res) => {
  try {
    const current = loadUserMemory();
    const { basicInfo, personality, preferences, customNotes } = req.body;
    if (basicInfo !== undefined) current.basicInfo = basicInfo;
    if (personality !== undefined) current.personality = personality;
    if (preferences !== undefined) current.preferences = preferences;
    if (customNotes !== undefined) current.customNotes = customNotes;
    saveUserMemory(current);
    res.json({ ok: true, userMemory: current });
  } catch (e) {
    res.status(500).json({ error: "保存长期记忆出错咧: " + e.message });
  }
});

// POST /chat —— 主聊天接口
app.post("/chat", async (req, res) => {
  const { message, apiKey, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: "么消息，你社个啥嘛" });
  }
  if (!apiKey) {
    return res.status(400).json({ error: "API Key 么填" });
  }

  try {
    // 加载用户记忆，构建增强版 system prompt
    const userMemory = loadUserMemory();
    const systemPrompt = buildSystemPrompt(userMemory);

    // 构建 messages 数组：system + 最近聊天记录 + 当前消息
    const messages = [{ role: "system", content: systemPrompt }];

    if (history && Array.isArray(history)) {
      // 取最近 60 条历史（30 轮对话）
      const recent = history.slice(-60);
      for (const msg of recent) {
        if (msg.role && msg.content) {
          messages.push({ role: msg.role, content: msg.content });
        }
      }
    }

    messages.push({ role: "user", content: message });

    // 调用 DeepSeek
    const resp = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages,
        temperature: 0.9,
        max_tokens: 600,
      }),
    });

    if (!resp.ok) {
      const err = await resp.text();
      return res.status(resp.status).json({ error: `DeepSeek 出错咧: ${err}` });
    }

    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content ?? "额…额莫听懂，你再说一哈？";

    // 保存到聊天记录
    const chatHistory = loadChatHistory();
    const now = new Date().toISOString();
    chatHistory.push({ role: "user", content: message, timestamp: now });
    chatHistory.push({ role: "assistant", content: reply, timestamp: now });
    saveChatHistory(chatHistory);

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: `服务器出错咧: ${err.message}` });
  }
});

// ==================== 启动服务器 ====================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`老李在端口 ${PORT} 上等你谝哩`);
  console.log(`数据目录: ${DATA_DIR}`);
});
