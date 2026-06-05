[🇬🇧 English](README.md) | 🇨🇳 中文

# 谝闲传

> 不是一个聊天机器人 —— 是一个邻居。一个陕西老汉，坐在院子里晒暖暖，陪你唠些有的没的。

## 这是个啥

**谝闲传**，陕西话里就是聊天的意思。这是一个说纯正关中话的 AI 陪聊，专门陪那些不会说普通话、不认识几个字的陕西农村留守老人。

大模型能做陪伴。但大模型做不到的 —— 也是这个项目试图做的 —— 是用一种真正"有根"的声音说话。普通话的 AI 像说明书，**老李**才像认识了你三十年的邻居。

## 它咋跑滴

```
浏览器(HTML) → POST /chat → Express 后端 → DeepSeek V4 API
                                                ↑
                                    System Prompt: 纯陕西关中方言人设
```

系统提示里塞了五十多个方言词和发音规则（我→额，说→社，下→哈……），人设是一个五十二岁的关中老汉"老李"，爱谝闲传、热心肠。API Key 在前端输入，随请求带过去，服务器不存、不落盘。

## 功能

- **纯方言输出** —— 句句关中味，普通话一个字都不冒
- **适老界面** —— 20px 大字号、高对比度暖色调、大按钮、零学习成本
- **前端零依赖** —— 一个 HTML 文件，双击就打开
- **一键启动** —— `start.bat` 同时拉起后端和浏览器
- **隐私安全** —— API Key 只存浏览器 localStorage，服务器不过手

## 快速上手

```bash
# 1. 克隆
git clone git@github.com:jiangziyong3-lgtm/-.git pianxianchuan
cd pianxianchuan

# 2. 安装 & 启动后端
cd backend && npm install && npm start

# 3. 浏览器打开 frontend/index.html
#    （Windows 上直接双击 start.bat 就行）
```

在顶栏贴上 DeepSeek 的 API Key，开谝。

## 项目结构

```
pianxianchuan/
├── start.bat              → 一键启动脚本（Windows）
├── backend/
│   ├── package.json
│   └── server.js          → Express 代理、系统人设、调 DeepSeek
└── frontend/
    └── index.html          → 单文件聊天界面，CSS + JS 全内联
```

## License

MIT —— 随便玩，别欺负老汉就行。
