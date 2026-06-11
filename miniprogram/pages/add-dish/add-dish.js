const { CATEGORIES } = require('../../utils/constants');
const { addDish, uploadDishImage } = require('../../utils/db');

Page({
  data: {
    categories: CATEGORIES,
    name: '',
    selectedCategory: '',
    imagePath: '',
    link: '',
    submitting: false
  },

  onLoad() {
    this.setData({ categories: CATEGORIES });
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [field]: e.detail.value });
  },

  onCategorySelect(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ selectedCategory: key });
  },

  onChooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ imagePath: res.tempFilePaths[0] });
      }
    });
  },

  async onSubmit() {
    const { name, selectedCategory, imagePath, link } = this.data;

    if (!name.trim()) {
      wx.showToast({ title: '请输入菜名', icon: 'none' });
      return;
    }
    if (!selectedCategory) {
      wx.showToast({ title: '请选择分类', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    try {
      let imageFileID = '';

      // 有图片则先上传
      if (imagePath) {
        imageFileID = await uploadDishImage(imagePath);
      }

      // 获取 familyId
      const app = getApp();
      const familyId = app.getFamilyId();

      // 写入数据库
      await addDish({
        name: name.trim(),
        category: selectedCategory,
        image: imageFileID,
        link: link.trim(),
        familyId
      });

      wx.showToast({ title: '添加成功 🐾', icon: 'success' });

      setTimeout(() => {
        wx.navigateBack();
      }, 1200);

    } catch (err) {
      console.error('添加菜品失败:', err);
      wx.showToast({ title: '添加失败，请重试', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
