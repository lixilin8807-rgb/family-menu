# CLAUDE.md — 家庭趣味点菜小程序 v4

## 项目简介

猫主题卡通风格的微信小程序，用于家庭日常点菜和冰箱食材管理。基于微信小程序云开发。v4 采用 Organic 自然风 UI（砂岩底+陶土主色+鼠尾草辅色+呼吸感交互），支持家庭组同步、日历历史、菜品留言。

## 文档索引

| 文档 | 路径 | 说明 |
|------|------|------|
| 功能需求 | [docs/requirements.md](docs/requirements.md) | 所有 v2 功能点的详细定义（含家庭组、日历、留言） |
| 技术规范 | [docs/technical-spec.md](docs/technical-spec.md) | 技术栈、数据库集合设计（含 families）、云函数设计、v2 色彩变量表 |
| 设计规范 | [docs/design-spec.md](docs/design-spec.md) | v4 Organic 自然风配色、呼吸感交互、组件规范、4 Tab 布局 |
| 预置菜品 | [docs/preset-dishes.md](docs/preset-dishes.md) | 50 道预设家常菜清单 |
| 执行计划 | [docs/execution-steps.md](docs/execution-steps.md) | v2 分阶段（0-9）任务清单与里程碑 |
| 开发日志 | [dev-log/](dev-log/) | 每日开发记录 |

## 工作约定

### 每次开始工作前
1. **先读取** `docs/execution-steps.md` — 了解当前进度和下一个待执行任务
2. **查看最新开发日志** — `dev-log/` 下按日期最新的文件，确认上次完成情况
3. **读取相关规范文档** — 根据当前任务类型，读取对应的 spec 文档

### 开发过程中
4. **分阶段小步执行** — 每阶段 3-6 个小任务，完成后立即编译验证
5. **不跳阶段** — 严格按阶段 0→1→2→...→9 顺序推进
6. **先骨架后血肉** — 先让页面可编译运行，再逐步完善功能和样式
7. **遵循设计规范** — 所有 UI 代码参照 `docs/design-spec.md` 中的 v4 Organic 色彩、圆角、阴影

### 每次工作结束后
8. **更新开发日志** — 在最新 `dev-log/YYYY-MM-DD.md` 中记录今日完成和待办
9. **更新执行计划** — 将已完成任务的状态标记为 ✅，更新进度总览

---

## 技术速查

### 云数据库 API
```javascript
const db = wx.cloud.database();
const _ = db.command;

// 查询（v2 带 familyId 过滤）
db.collection('dishes').where({ familyId, category: 'meat' }).get()
// 随机
db.collection('dishes').where({ familyId }).count().then(res => {
  const rand = Math.floor(Math.random() * res.total);
  db.collection('dishes').where({ familyId }).skip(rand).limit(1).get();
});
// 添加（v2 带 familyId）
db.collection('dishes').add({ data: { ..., familyId } });
// 更新数组（留言 push）
db.collection('daily_menu').doc(id).update({
  data: { comments: _.push([comment]) }
});
```

### 云函数 API
```javascript
// 调用云函数
wx.cloud.callFunction({
  name: 'createFamily',
  data: { name: '王家厨房' }
}).then(res => {
  // res.result = { code, familyId }
});

wx.cloud.callFunction({
  name: 'joinFamily',
  data: { code: 'A7X3K9' }
}).then(res => {
  // res.result = { familyId, familyName }
});
```

### 云存储 API
```javascript
wx.chooseImage({ count: 1, sizeType: ['compressed'] });
wx.compressImage({ quality: 60 });
wx.cloud.uploadFile({ cloudPath, filePath });
```

### 用户授权
```javascript
wx.getUserProfile({
  desc: '用于展示头像和昵称',
  success: (res) => {
    // res.userInfo.avatarUrl, res.userInfo.nickName
  }
});
```

### v4 Organic 色彩速查
```
背景 #EDE4D3 | 主色 #C67B4B | 辅色 #8DA08B | 文字 #3D3228 | 辅文字 #8B7B6B
卡片 #F7F3EC | 阴影 rgba(139,115,85,...) | 圆角 32rpx(卡片) 48rpx(按钮) 40rpx(标签)
过渡 400ms ease | 猫咪呼吸动画 4s cat-breathe
```

## 项目目录

```
family-menu/
├── CLAUDE.md              ← 👈 你在这里
├── docs/                  ← 所有标准文档
│   ├── requirements.md
│   ├── technical-spec.md
│   ├── design-spec.md
│   ├── preset-dishes.md
│   └── execution-steps.md
├── dev-log/               ← 每日开发日志
├── cloudfunctions/        ← v2 云函数
│   ├── createFamily/
│   │   ├── index.js
│   │   └── package.json
│   └── joinFamily/
│       ├── index.js
│       └── package.json
└── miniprogram/           ← 小程序源代码
    ├── app.js / .json / .wxss
    ├── pages/
    │   ├── index/         — 首页（随机推荐）
    │   ├── dishes/        — 全部菜品（网格 + FAB）
    │   ├── add-dish/      — 添加菜品
    │   ├── menu/          — 菜单汇总（日历 + 留言）
    │   ├── fridge/        — 冰箱管理（购买日期）
    │   └── mine/          — 我的（v2 新增：家庭组管理）
    ├── components/
    │   ├── dish-card/     — 菜品卡片组件
    │   └── cat-empty/     — 空状态猫咪组件
    └── utils/
        ├── db.js          — 数据库操作封装
        └── constants.js   — 分类常量
```
