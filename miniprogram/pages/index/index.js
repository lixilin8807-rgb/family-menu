const { CATEGORIES, getCategory, getToday } = require('../../utils/constants');
const { getRandomDish, getDishes, addToMenu } = require('../../utils/db');

Page({
  data: {
    userInfo: null,
    greeting: '人是铁，饭是钢，一顿不吃饿得慌~喵🐱',
    categories: CATEGORIES,
    activeCategory: '',
    keyword: '',
    randomDish: null,
    categoryLabel: '',
    categoryColor: '',
    categoryBgColor: ''
  },

  onLoad() {
    this.setData({ categories: CATEGORIES });
    this.loadUserInfo();
  },

  onShow() {
    // 同步自定义 TabBar 选中态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    if (!this.data.randomDish) {
      this.pickRandomDish();
    }
  },

  // 加载用户信息
  loadUserInfo() {
    const app = getApp();
    app.getUserInfo().then(userInfo => {
      this.setData({ userInfo });
    });
  },

  // 随机选菜
  async onPickDish() {
    this.pickRandomDish(this.data.activeCategory);
  },

  async pickRandomDish(category) {
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      const dish = await getRandomDish(category || undefined, familyId);
      if (dish) {
        const cat = getCategory(dish.category);
        this.setData({
          randomDish: dish,
          categoryLabel: cat ? `${cat.icon} ${cat.label}` : '',
          categoryColor: cat ? cat.color : '',
          categoryBgColor: cat ? cat.bgColor : ''
        });
      } else {
        wx.showToast({ title: '还没有菜品，快去添加吧~', icon: 'none' });
      }
    } catch (err) {
      console.error('获取推荐失败:', err);
      wx.showToast({ title: '加载失败，请检查网络', icon: 'none' });
    }
  },

  // 搜索
  onSearch(e) {
    this.setData({ keyword: e.detail.value });
  },

  // 确认搜索 → 跳转菜品列表
  onSearchConfirm() {
    const keyword = this.data.keyword.trim();
    if (keyword) {
      wx.navigateTo({
        url: `/pages/dishes/dishes?keyword=${encodeURIComponent(keyword)}`
      });
    }
  },

  // 分类切换
  onCategoryTap(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ activeCategory: key });
    this.pickRandomDish(key || undefined);
  },

  // 查看菜品详情 → 跳转菜品列表页
  onViewDetail(e) {
    const dish = e.currentTarget.dataset.dish;
    wx.navigateTo({
      url: `/pages/dishes/dishes?category=${dish.category || ''}`
    });
  },

  // 加入今日菜单
  async onAddToMenu() {
    if (!this.data.randomDish) return;
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      await addToMenu(this.data.randomDish, familyId);
      wx.showToast({ title: '已加入今日菜单 🐾', icon: 'success' });
      // 重新随机
      this.pickRandomDish(this.data.activeCategory);
    } catch (err) {
      console.error('加入菜单失败:', err);
      wx.showToast({ title: '加入失败', icon: 'none' });
    }
  }
});
