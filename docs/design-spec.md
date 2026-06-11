# UI 设计规范 — 家庭趣味点菜小程序 v4 (Organic)

## 一、设计理念

**猫主题 × Organic 自然风 × 呼吸感交互**

选用 Organic 自然风锚点：砂岩底色、陶土主色、鼠尾草辅色，搭配圆润转角和呼吸般微交互。像一本温暖的家庭食谱手账，让界面有"家"的质感而非"产品"的精致。

### 差异化特征：「呼吸感表面」

- **卡片轻触**：阴影从黏土色 warm-expand 到陶土色，不只是缩小
- **猫咪 emoji**：4s 缓动缩放脉冲（1.0 → 1.04 → 1.0），像在呼吸
- **统一过渡**：400ms ease，所有交互动效一致

---

## 二、色彩系统（Organic v4）

| CSS 变量 | 色值 | 用途 |
|----------|------|------|
| `--bg` | `#EDE4D3` | 页面背景（砂岩色） |
| `--card-bg` | `#F7F3EC` | 卡片背景（极浅砂岩） |
| `--surface-light` | `#F2EDE4` | 浅表面（输入框等） |
| `--primary` | `#C67B4B` | 主品牌色（陶土橙棕） |
| `--primary-dark` | `#A0603A` | 按下态 |
| `--primary-light` | `#E8C9B0` | 浅主色背景 |
| `--secondary` | `#8DA08B` | 辅助色（鼠尾草绿） |
| `--accent` | `#D4A853` | 强调色（赭石金） |
| `--text` | `#3D3228` | 主文字（深泥土色） |
| `--text-secondary` | `#8B7B6B` | 辅助文字（黏土棕） |
| `--text-hint` | `#B8A898` | 提示/占位（砂岩棕） |
| `--border` | `#DDD5C8` | 分割线/边框 |
| `--border-light` | `#E8E1D5` | 浅边框 |

### 阴影

| CSS 变量 | 值 |
|----------|-----|
| `--shadow-sm` | `0 4rpx 16rpx rgba(139,115,85,0.06)` |
| `--shadow` | `0 8rpx 24rpx rgba(139,115,85,0.10)` |
| `--shadow-md` | `0 8rpx 28rpx rgba(139,115,85,0.15)` |
| `--shadow-lg` | `0 12rpx 36rpx rgba(139,115,85,0.20)` |

### 分类大地色（马卡龙替代）

| 分类 | 背景色 | 文字色 |
|------|--------|--------|
| 荤菜 meat | `#F0D5C0` | `#8B4513` |
| 素菜 veggie | `#DCE5D8` | `#4A6741` |
| 汤品 soup | `#F0E0C0` | `#8B6914` |
| 主食 staple | `#EDD8C8` | `#7B5B3A` |
| 小吃 snack | `#F0D8D0` | `#8B5A4A` |
| 饮品 drink | `#D8E2E6` | `#4A6A7A` |

---

## 三、圆角规范

| 元素 | 值 | CSS 变量 |
|------|-----|---------|
| 小元素（输入框、留言泡） | `16rpx` | `--radius-sm` |
| 卡片 | `32rpx` | `--radius` |
| 标签 | `40rpx` | `--radius-md` |
| 按钮 | `48rpx` | `--radius-lg` |
| 大 CTA 按钮 | `56rpx` | `--radius-xl` |

---

## 四、动画规范

| 元素 | 动画 | 参数 |
|------|------|------|
| 猫咪 emoji | cat-breathe（浮动+呼吸） | 4s ease-in-out 循环 |
| 按钮按下 | 缩放 + 阴影增强 | 0.97 scale, 400ms ease |
| 卡片点击 | 缩放 + 阴影暖扩 | 0.98 scale, 400ms ease |
| 弹窗出现 | opacity 0→1 | 300ms ease |
| 标签切换 | 阴影抬高 | 400ms ease |

---

## 五、页面布局

| 属性 | 值 |
|------|-----|
| 页面内边距 | `24rpx 32rpx` |
| 卡片间距 | `20rpx` |
| 标题字号 | `36rpx` bold |
| 正文字号 | `28rpx` |
| 辅助文字 | `24rpx` |
| 底部留白 | `140rpx`（TabBar） |

---

## 六、TabBar

- 选中色：`#C67B4B`（陶土橙棕）
- 未选中：`#8B7B6B`（黏土棕）
- 背景：`#F7F3EC`（极浅砂岩）
- 三角指示器：陶土色，`300ms ease` 过渡

---

## 七、字体

系统默认中文字体栈（WeChat 限制）：

```css
font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC',
             'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
```

---

## 八、导航栏

- 背景色：`#C67B4B`（陶土橙棕）
- 文字色：白色
- 使用原生导航栏（非自定义）
