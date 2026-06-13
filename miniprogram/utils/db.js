/**
 * 云数据库操作封装 v2
 * 家庭组功能就绪 — familyId 用于读写过滤
 * familyId 为空字符串时向后兼容（显示全部数据），有值时按家庭组过滤
 */
const db = wx.cloud.database();
const _ = db.command;
const { getToday } = require('./constants');

// ==================== 辅助函数 ====================

/** 构建 familyId 条件：仅当 familyId 非空时过滤，同时兼容无 familyId 的旧数据 */
function buildFamilyCondition(familyId) {
  if (!familyId) return {};
  return _.or([
    { familyId: familyId },
    { familyId: '' }
  ]);
}

// ==================== 菜品 ====================

function getDishes({ category, keyword, familyId, skip = 0, limit = 20 } = {}) {
  let query = db.collection('dishes');
  // 合并所有条件为一次 where 调用，避免链式 where 覆盖问题
  const conditions = [];
  if (familyId) conditions.push(buildFamilyCondition(familyId));
  if (category) conditions.push({ category });
  if (keyword) conditions.push({ name: db.RegExp({ regexp: keyword, options: 'i' }) });
  if (conditions.length > 0) query = query.where(_.and(conditions));
  return query.skip(skip).limit(limit).orderBy('createTime', 'desc').get().then(r => r.data);
}

async function getRandomDish(category, familyId) {
  let query = db.collection('dishes');
  const conditions = [];
  if (familyId) conditions.push(buildFamilyCondition(familyId));
  if (category) conditions.push({ category });
  if (conditions.length > 0) query = query.where(_.and(conditions));
  const countRes = await query.count();
  if (countRes.total === 0) return null;
  const rand = Math.floor(Math.random() * countRes.total);
  const res = await query.skip(rand).limit(1).get();
  return res.data[0] || null;
}

function addDish(data) {
  return db.collection('dishes').add({
    data: {
      name: data.name, category: data.category,
      image: data.image || '', link: data.link || '',
      familyId: data.familyId || '', isPreset: false,
      createTime: new Date()
    }
  });
}

function updateDishLink(dishId, link) {
  return db.collection('dishes').doc(dishId).update({ data: { link } });
}

async function uploadDishImage(filePath) {
  const c = await wx.compressImage({ src: filePath, quality: 60 });
  const p = `dish-images/${Date.now()}-${Math.random().toString(36).slice(2,8)}.jpg`;
  const u = await wx.cloud.uploadFile({ cloudPath: p, filePath: c.tempFilePath });
  return u.fileID;
}

/** 按 ID 获取单个菜品（带 familyId 过滤） */
function getDishById(dishId, familyId) {
  if (!familyId) return db.collection('dishes').doc(dishId).get().then(r => r.data);
  return db.collection('dishes').where(_.and([
    { _id: dishId },
    buildFamilyCondition(familyId)
  ])).get().then(r => r.data[0] || null);
}

// ==================== 菜单 ====================

function getMenuByDate(date, familyId) {
  let query = db.collection('daily_menu');
  const conditions = [{ date: date || getToday() }];
  if (familyId) conditions.push(buildFamilyCondition(familyId));
  query = query.where(_.and(conditions));
  return query.orderBy('createTime', 'desc').get().then(r => r.data);
}

function getTodayMenu() { return getMenuByDate(getToday()); }

function addToMenu(dish, familyId) {
  return db.collection('daily_menu').add({
    data: {
      dishId: dish._id, dishName: dish.name,
      dishImage: dish.image || '', dishCategory: dish.category || '',
      date: getToday(), familyId: familyId || '',
      comments: [], createTime: new Date()
    }
  });
}

function removeFromMenu(id) { return db.collection('daily_menu').doc(id).remove(); }

function addComment(menuItemId, comment) {
  return db.collection('daily_menu').doc(menuItemId).update({
    data: { comments: _.push([{ ...comment, createTime: new Date() }]) }
  });
}

// ==================== 冰箱 ====================

function getFridgeItems(familyId) {
  let query = db.collection('fridge');
  if (familyId) query = query.where(buildFamilyCondition(familyId));
  return query.orderBy('createTime', 'desc').get().then(r => r.data);
}

function addFridgeItem(data) {
  return db.collection('fridge').add({
    data: {
      name: data.name, purchaseDate: data.purchaseDate || '',
      expiryDate: data.expiryDate, familyId: data.familyId || '',
      createTime: new Date()
    }
  });
}

function removeFridgeItem(id) { return db.collection('fridge').doc(id).remove(); }

// ==================== 家庭组 ====================

async function callCreateFamily(name, userInfo) {
  const res = await wx.cloud.callFunction({
    name: 'createFamily',
    data: { name, nickName: userInfo.nickName || '家庭成员', avatarUrl: userInfo.avatarUrl || '' }
  });
  return res.result;
}

async function callJoinFamily(code, userInfo) {
  const res = await wx.cloud.callFunction({
    name: 'joinFamily',
    data: { code, nickName: userInfo.nickName || '家庭成员', avatarUrl: userInfo.avatarUrl || '' }
  });
  return res.result;
}

function getFamilyInfo(familyId) {
  if (!familyId) return Promise.resolve(null);
  return db.collection('families').doc(familyId).get().then(r => r.data).catch(() => null);
}

module.exports = {
  getDishes, getRandomDish, getDishById, addDish, uploadDishImage, updateDishLink,
  getTodayMenu, getMenuByDate, addToMenu, removeFromMenu, addComment,
  getFridgeItems, addFridgeItem, removeFridgeItem,
  callCreateFamily, callJoinFamily, getFamilyInfo
};
