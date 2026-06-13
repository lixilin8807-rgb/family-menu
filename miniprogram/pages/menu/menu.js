const { getToday } = require('../../utils/constants');
const { getMenuByDate, removeFromMenu, addToMenu, addComment, updateDishLink, getDishById } = require('../../utils/db');

Page({
  data: {
    currentDate: '',       // 当前选中日期 'YYYY-MM-DD'
    displayDate: '',       // 显示日期文字 "2026年6月8日"
    weekday: '',           // 星期几
    isToday: true,         // 是否今天
    menuList: [],
    commentInputs: {},     // 每条菜单的留言输入 { menuId: text }
    showDetail: false,
    detailDish: {},
    editingLink: false,
    editLinkValue: ''
  },

  onLoad() {
    this.setToday();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
    this.loadMenu();
  },

  // 设置为今天
  setToday() {
    const d = new Date();
    this.setDate(d);
  },

  // 设置日期并更新显示
  setDate(d) {
    const today = getToday();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const weekMap = ['日', '一', '二', '三', '四', '五', '六'];

    this.setData({
      currentDate: dateStr,
      displayDate: `${yyyy}年${mm}月${dd}日`,
      weekday: `星期${weekMap[d.getDay()]}`,
      isToday: dateStr === today
    });
    this.loadMenu();
  },

  // 前一天
  onPrevDay() {
    const d = new Date(this.data.currentDate);
    d.setDate(d.getDate() - 1);
    this.setDate(d);
  },

  // 后一天
  onNextDay() {
    const d = new Date(this.data.currentDate);
    d.setDate(d.getDate() + 1);
    this.setDate(d);
  },

  async loadMenu() {
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      const list = await getMenuByDate(this.data.currentDate, familyId);
      this.setData({ menuList: list });
    } catch (err) {
      console.error('加载菜单失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  // 留言输入
  onCommentInput(e) {
    const id = e.currentTarget.dataset.id;
    const value = e.detail.value;
    this.setData({
      [`commentInputs.${id}`]: value
    });
  },

  // 发送留言
  async onSendComment(e) {
    const id = e.currentTarget.dataset.id;
    const text = (this.data.commentInputs[id] || '').trim();
    if (!text) {
      wx.showToast({ title: '请输入留言内容', icon: 'none' });
      return;
    }

    try {
      // 获取用户昵称
      const app = getApp();
      const userInfo = await app.getUserInfo();
      await addComment(id, {
        openId: '',
        nickName: userInfo.nickName || '家庭成员',
        text
      });
      wx.showToast({ title: '留言成功 🐾', icon: 'success' });
      // 清空输入
      this.setData({ [`commentInputs.${id}`]: '' });
      // 刷新列表
      this.loadMenu();
    } catch (err) {
      console.error('留言失败:', err);
      wx.showToast({ title: '留言失败', icon: 'none' });
    }
  },

  // 点击菜品 → 获取详情并展示弹窗（v2：带 familyId 过滤）
  async onTapDish(e) {
    const { id, dishid, name } = e.currentTarget.dataset;
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      const { getCategory } = require('../../utils/constants');
      // 优先走 db 封装（含 familyId 过滤），无家庭组时走直查
      const dish = await getDishById(dishid, familyId);
      if (dish) {
        const cat = getCategory(dish.category);
        this.setData({
          showDetail: true,
          detailDish: {
            ...dish,
            categoryLabel: cat ? `${cat.icon} ${cat.label}` : '',
            menuId: id
          },
          editingLink: false,
          editLinkValue: ''
        });
      } else {
        // 菜品不属于当前家庭组或不存在
        wx.showToast({ title: '菜品不存在或无权查看', icon: 'none' });
      }
    } catch (err) {
      console.error('获取菜品详情失败:', err);
      this.setData({
        showDetail: true,
        detailDish: {
          _id: dishid,
          name: name,
          link: '',
          image: '',
          categoryLabel: '',
          menuId: id
        },
        editingLink: false,
        editLinkValue: ''
      });
    }
  },

  onCloseDetail() {
    this.setData({ showDetail: false, editingLink: false });
  },

  // 编辑教程链接
  onEditLink() {
    this.setData({
      editingLink: true,
      editLinkValue: this.data.detailDish.link || ''
    });
  },

  onLinkInput(e) {
    this.setData({ editLinkValue: e.detail.value });
  },

  onCancelEdit() {
    this.setData({ editingLink: false, editLinkValue: '' });
  },

  async onSaveLink() {
    const dishId = this.data.detailDish._id;
    const newLink = this.data.editLinkValue.trim();

    if (!newLink) {
      wx.showToast({ title: '请输入链接', icon: 'none' });
      return;
    }

    try {
      await updateDishLink(dishId, newLink);
      wx.showToast({ title: '链接已保存 🐾', icon: 'success' });
      this.setData({
        'detailDish.link': newLink,
        editingLink: false
      });
    } catch (err) {
      console.error('保存链接失败:', err);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  // 加入今日菜单（从弹窗）
  async onAddToMenu() {
    try {
      const app = getApp();
      const familyId = app.getFamilyId();
      await addToMenu(this.data.detailDish, familyId);
      wx.showToast({ title: '已加入今日菜单 🐾', icon: 'success' });
      this.setData({ showDetail: false });
      this.loadMenu();
    } catch (err) {
      console.error('加入失败:', err);
      wx.showToast({ title: '加入失败', icon: 'none' });
    }
  },

  // 长按删除
  onLongPress(e) {
    const { id, name } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除菜品',
      content: `确定要从菜单中移除「${name}」吗？`,
      confirmColor: '#C67B4B',
      success: async (res) => {
        if (res.confirm) {
          try {
            await removeFromMenu(id);
            wx.showToast({ title: '已移除 🐾', icon: 'success' });
            this.loadMenu();
          } catch (err) {
            console.error('删除失败:', err);
            wx.showToast({ title: '删除失败: ' + (err.errMsg || '未知错误'), icon: 'none' });
          }
        }
      }
    });
  }
});
