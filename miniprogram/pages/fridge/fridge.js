const { getFridgeItems, addFridgeItem, removeFridgeItem } = require('../../utils/db');

// 食材图标映射
const ICON_MAP = ['🥩', '🥬', '🥚', '🧀', '🍅', '🐟', '🍗', '🥕', '🧅', '🍄'];

Page({
  data: {
    newName: '',
    newPurchaseDate: '',
    newExpiryDate: '',
    items: []
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    this.loadItems();
  },

  async loadItems() {
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      const items = await getFridgeItems(familyId);
      // 添加图标
      const enriched = items.map((item, index) => ({
        ...item,
        icon: ICON_MAP[index % ICON_MAP.length]
      }));
      this.setData({ items: enriched });
    } catch (err) {
      console.error('加载冰箱失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [field]: e.detail.value });
  },

  onPurchaseDateChange(e) {
    this.setData({ newPurchaseDate: e.detail.value });
  },

  onExpiryDateChange(e) {
    this.setData({ newExpiryDate: e.detail.value });
  },

  async onAddItem() {
    const { newName, newPurchaseDate, newExpiryDate } = this.data;

    if (!newName.trim()) {
      wx.showToast({ title: '请输入食材名称', icon: 'none' });
      return;
    }
    if (!newPurchaseDate) {
      wx.showToast({ title: '请选择购买日期', icon: 'none' });
      return;
    }
    if (!newExpiryDate) {
      wx.showToast({ title: '请选择保质期', icon: 'none' });
      return;
    }

    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      await addFridgeItem({
        name: newName.trim(),
        purchaseDate: newPurchaseDate,
        expiryDate: newExpiryDate,
        familyId
      });
      wx.showToast({ title: '已添加 🐾', icon: 'success' });
      this.setData({ newName: '', newPurchaseDate: '', newExpiryDate: '' });
      this.loadItems();
    } catch (err) {
      console.error('添加食材失败:', err);
      wx.showToast({ title: '添加失败', icon: 'none' });
    }
  },

  // 长按删除
  onDeleteItem(e) {
    const { id, name } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除食材',
      content: `确定要删除「${name}」吗？`,
      confirmColor: '#C67B4B',
      success: async (res) => {
        if (res.confirm) {
          try {
            await removeFridgeItem(id);
            wx.showToast({ title: '已删除', icon: 'success' });
            this.loadItems();
          } catch (err) {
            console.error('删除失败:', err);
            wx.showToast({ title: '删除失败: ' + (err.errMsg || '未知错误'), icon: 'none', duration: 3000 });
          }
        }
      }
    });
  }
});
