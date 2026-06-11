# 技术规范 — 家庭趣味点菜小程序 v2

## 一、技术栈

| 层面 | 技术选型 |
|------|---------|
| 前端框架 | 微信小程序原生框架（WXML + WXSS + JS） |
| 后端服务 | 微信云开发 CloudBase（云函数 + 云数据库 + 云存储） |
| 数据库 | 云开发 JSON 文档数据库 |
| 文件存储 | 云开发云存储（菜品图片） |
| 认证 | 微信小程序原生授权 wx.getUserProfile |

---

## 二、云开发初始化

```javascript
App({
  onLaunch() {
    wx.cloud.init({
      env: 'cloud1-d1g86gmgv3e409510',
      traceUser: true
    });
    this.globalData = {
      userInfo: null,
      familyId: '',       // v2: 当前家庭组 _id
      familyInfo: null    // v2: 当前家庭组完整信息
    };
  }
});
```

---

## 三、数据库集合设计

### 3.1 `families` — 家庭组表（v2 新增）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | 数据库自动生成 |
| `name` | string | 是 | 家庭组名称 |
| `code` | string | 是 | 6 位唯一共享码（大写字母+数字） |
| `creatorOpenId` | string | 是 | 创建者 openId |
| `members` | array | 是 | 成员列表 |
| `members[].openId` | string | 是 | 成员 openId |
| `members[].nickName` | string | 是 | 成员昵称 |
| `members[].avatarUrl` | string | 否 | 成员头像 URL |
| `members[].joinTime` | Date | 是 | 加入时间 |
| `createTime` | Date | 是 | 创建时间 |

**权限**：读"所有用户"、写"仅创建者"（云函数可写）

### 3.2 `dishes` — 菜品表（v2 新增字段）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | |
| `name` | string | 是 | 菜名 |
| `category` | string | 是 | meat / veggie / soup / staple / snack / drink |
| `image` | string | 否 | 云存储文件 ID |
| `link` | string | 否 | 外部教程链接 |
| `isPreset` | boolean | 否 | 是否预置菜品 |
| `familyId` | string | 否 | **v2 新增** — 家庭组 _id，空字符串 = 全局可见 |
| `createTime` | Date | 是 | |

### 3.3 `daily_menu` — 今日菜单表（v2 新增字段）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | |
| `dishId` | string | 是 | 关联 dishes._id |
| `dishName` | string | 是 | 菜名（冗余） |
| `dishImage` | string | 否 | 菜品图片（冗余） |
| `dishCategory` | string | 否 | 分类（冗余） |
| `date` | string | 是 | 日期 'YYYY-MM-DD' |
| `familyId` | string | 否 | **v2 新增** — 家庭组 _id |
| `comments` | array | 否 | **v2 新增** — 留言列表 |
| `comments[].openId` | string | 是 | 留言者 openId |
| `comments[].nickName` | string | 是 | 留言者昵称 |
| `comments[].text` | string | 是 | 留言内容 |
| `comments[].createTime` | Date | 是 | 留言时间 |
| `createTime` | Date | 是 | |

### 3.4 `fridge` — 冰箱食材表（v2 新增字段）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | |
| `name` | string | 是 | 食材名称 |
| `purchaseDate` | string | 否 | **v2 新增** — 购买日期 'YYYY-MM-DD' |
| `expiryDate` | string | 是 | 保质期日期 |
| `familyId` | string | 否 | **v2 新增** — 家庭组 _id |
| `createTime` | Date | 是 | |

---

## 四、云函数设计

### 4.1 `createFamily`
```
目录: cloudfunctions/createFamily/
文件: index.js + package.json
输入: { name: string }
输出: { code: string, familyId: string }
权限: 匿名访问（通过 context 获取 openId）
```

### 4.2 `joinFamily`
```
目录: cloudfunctions/joinFamily/
文件: index.js + package.json
输入: { code: string }
输出: { familyId: string, familyName: string }
权限: 匿名访问
```

---

## 五、家庭组数据隔离策略

```
┌─────────────────────────────────────┐
│  familyId = ""                      │
│  → 未加入家庭组                      │
│  → 看到全部数据（兼容 v1）            │
│  → 新添加数据写入 familyId = ""      │
├─────────────────────────────────────┤
│  familyId = "xxx"                   │
│  → 已加入家庭组                      │
│  → 所有查询 where({ familyId })     │
│  → 新添加数据写入 familyId = "xxx"   │
└─────────────────────────────────────┘
```

---

## 六、utils/db.js API 清单

### 菜品
- `getDishes({ category, keyword, familyId, skip, limit })` — 查询菜品列表
- `getRandomDish(category, familyId)` — 随机获取一道菜
- `addDish(data)` — 添加菜品（data 含 familyId）
- `updateDishLink(dishId, link)` — 更新教程链接
- `uploadDishImage(filePath)` — 上传图片到云存储

### 菜单
- `getTodayMenu(familyId)` — 获取今日菜单
- `getMenuByDate(date, familyId)` — 按日期查询菜单（v2 新增）
- `addToMenu(dish, familyId)` — 加入菜单
- `removeFromMenu(id)` — 移除菜单项
- `addComment(menuItemId, comment)` — 添加留言（v2 新增）

### 冰箱
- `getFridgeItems(familyId)` — 获取食材列表
- `addFridgeItem(data)` — 添加食材（含 purchaseDate）
- `removeFridgeItem(id)` — 删除食材

### 家庭组（v2 新增）
- `callCreateFamily(name)` — 调用云函数创建家庭组
- `callJoinFamily(code)` — 调用云函数加入家庭组
- `getFamilyInfo(familyId)` — 获取家庭组详情

---

## 七、新色彩系统

| 用途 | v1 色值 | v2 色值 | 说明 |
|------|---------|---------|------|
| 背景色 | #FFF8F0 | **#FFF8E7** | 暖奶黄 |
| 主色调 | #FF8C42 | **#F28C71** | 蜜桃橙/珊瑚橘 |
| 文字色 | #3D3D3D | **#4A3728** | 深棕 |
| 辅文字 | #999999 | **#8B7355** | 浅棕 |
| 卡片圆角 | 24rpx | **24rpx**（保持） | |
| 按钮圆角 | 48rpx | **50rpx** | 更大圆角 |
| 阴影 | 普通灰阴影 | **蜜桃色微浮雕** | 0 6rpx 24rpx rgba(242,140,113,0.15) |

---

## 八、图片处理

- 上传前调用 `wx.compressImage()` 压缩质量至 60%
- 上传后获取 `cloud://` 路径存入数据库
- 展示时通过 `wx.cloud.getTempFileURL()` 换取临时链接
