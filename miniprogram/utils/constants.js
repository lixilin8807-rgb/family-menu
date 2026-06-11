/**
 * 分类常量定义 v4 — Organic 大地色马卡龙
 * 每个分类包含 key（数据库存储）、label（显示名称）、icon（emoji）、color（文字色）、bgColor（背景色）
 */
const CATEGORIES = [
  { key: 'meat',   label: '荤菜', icon: '🍖', color: '#8B4513', bgColor: '#F0D5C0' },
  { key: 'veggie', label: '素菜', icon: '🥬', color: '#4A6741', bgColor: '#DCE5D8' },
  { key: 'soup',   label: '汤品', icon: '🍲', color: '#8B6914', bgColor: '#F0E0C0' },
  { key: 'staple', label: '主食', icon: '🍚', color: '#7B5B3A', bgColor: '#EDD8C8' },
  { key: 'snack',  label: '小吃', icon: '🧁', color: '#8B5A4A', bgColor: '#F0D8D0' },
  { key: 'drink',  label: '饮品', icon: '🍹', color: '#4A6A7A', bgColor: '#D8E2E6' }
];

/**
 * 根据 key 获取分类信息
 */
function getCategory(key) {
  return CATEGORIES.find(c => c.key === key) || CATEGORIES[0];
}

/**
 * 获取今天的日期字符串 'YYYY-MM-DD'
 */
function getToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

module.exports = {
  CATEGORIES,
  getCategory,
  getToday
};
