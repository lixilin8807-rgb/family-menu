const { CATEGORIES, getCategory } = require('../../utils/constants');
const { getDishes, addToMenu } = require('../../utils/db');
const { seedPresetDishes } = require('../../utils/seed');

Page({
  data: {
    categories: CATEGORIES,
    activeCategory: '',
    keyword: '',
    dishes: [],
    showDetail: false,
    detailDish: {},
    detailCategoryColor: '',
    detailCategoryBg: '',
    importing: false
  },

  onLoad(options) {
    if (options) {
      if (options.category) {
        this.setData({ activeCategory: options.category });
      }
      if (options.keyword) {
        this.setData({ keyword: decodeURIComponent(options.keyword) });
      }
    }
    this.loadDishes();
  },

  onShow() {
    this.loadDishes();
  },

  async loadDishes() {
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      const dishes = await getDishes({
        category: this.data.activeCategory || undefined,
        keyword: this.data.keyword || undefined,
        familyId
      });
      const enriched = dishes.map(dish => {
        const cat = getCategory(dish.category);
        return {
          ...dish,
          categoryIcon: cat ? cat.icon : '',
          categoryLabel: cat ? cat.label : '',
          tagBgColor: cat ? cat.bgColor : '',
          tagColor: cat ? cat.color : ''
        };
      });
      this.setData({ dishes: enriched });
    } catch (err) {
      console.error('加载菜品失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onCategoryTap(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ activeCategory: key });
    this.loadDishes();
  },

  // 查看菜品详情
  onDishTap(e) {
    const index = e.currentTarget.dataset.index;
    const dish = this.data.dishes[index];
    if (dish) {
      const cat = getCategory(dish.category);
      this.setData({
        showDetail: true,
        detailDish: dish,
        detailCategoryColor: cat ? cat.color : '',
        detailCategoryBg: cat ? cat.bgColor : ''
      });
    }
  },

  onCloseDetail() {
    this.setData({ showDetail: false });
  },

  // 加入今日菜单
  async onAddToMenu() {
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      await addToMenu(this.data.detailDish, familyId);
      wx.showToast({ title: '已加入今日菜单 🐾', icon: 'success' });
      this.setData({ showDetail: false });
    } catch (err) {
      console.error('加入失败:', err);
      wx.showToast({ title: '加入失败', icon: 'none' });
    }
  },

  // 跳转添加菜品
  onAddDish() {
    wx.navigateTo({ url: '/pages/add-dish/add-dish' });
  },

  // 一键导入预置菜品
  async onImportDishes() {
    this.setData({ importing: true });

    try {
      const app = getApp();
      const familyId = app.getFamilyId();

      const count = await seedPresetDishes(familyId, () => {});

      if (count > 0) {
        wx.showToast({ title: `成功导入${count}道菜品 🐾`, icon: 'success' });
      } else {
        wx.showToast({ title: '菜品已存在，无需重复导入', icon: 'none' });
      }

      this.loadDishes();
    } catch (err) {
      console.error('导入预置菜品失败:', err);
      wx.showToast({ title: '导入失败，请检查网络', icon: 'none' });
    } finally {
      this.setData({ importing: false });
    }
  }
});
