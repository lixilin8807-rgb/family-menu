const { callCreateFamily, callJoinFamily, getFamilyInfo } = require('../../utils/db');

Page({
  data: {
    userInfo: null,
    displayName: '猫猫主人',
    familyInfo: null,
    familyCode: ''
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
    this.loadData();
  },

  async loadData() {
    const app = getApp();
    const userInfo = await app.getUserInfo();

    const customName = wx.getStorageSync('customNickName');
    const displayName = customName || userInfo.nickName || '猫猫主人';

    this.setData({ userInfo, displayName });

    const familyId = app.getFamilyId();
    if (familyId) {
      const info = await getFamilyInfo(familyId);
      if (info) {
        this.setData({ familyInfo: info, familyCode: info.code });
      } else {
        app.clearFamily();
        this.setData({ familyInfo: null, familyCode: '' });
      }
    } else {
      this.setData({ familyInfo: null, familyCode: '' });
    }
  },

  // 共享码输入
  onCodeInput(e) {
    this.setData({ familyCode: e.detail.value.toUpperCase() });
  },

  // 修改昵称
  onEditNickname() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '输入你的昵称',
      content: this.data.displayName,
      confirmText: '保存',
      confirmColor: '#C67B4B',
      success: (res) => {
        if (res.confirm && res.content && res.content.trim()) {
          const newName = res.content.trim();
          wx.setStorageSync('customNickName', newName);
          this.setData({ displayName: newName });
          wx.showToast({ title: '昵称已更新 🐾', icon: 'success' });
        }
      }
    });
  },

  // 微信授权
  getUserInfo() {
    const app = getApp();
    app.getUserInfo().then(userInfo => {
      this.setData({ userInfo });
    });
  },

  // 创建家庭组
  onCreateFamily() {
    wx.showModal({
      title: '创建家庭组',
      editable: true,
      placeholderText: '输入家庭组名称',
      confirmText: '创建',
      confirmColor: '#C67B4B',
      success: async (res) => {
        if (res.confirm && res.content && res.content.trim()) {
          wx.showLoading({ title: '创建中...' });
          try {
            const result = await callCreateFamily(res.content.trim(), this.data.userInfo);
            wx.hideLoading();

            if (result.success) {
              const app = getApp();
              app.setFamily(result.familyId, { _id: result.familyId, code: result.code, name: res.content.trim() });

              wx.showModal({
                title: '创建成功！🐾',
                content: `家庭组「${res.content.trim()}」已创建\n\n共享码：${result.code}\n\n将此共享码分享给家人，即可同步数据`,
                showCancel: false,
                confirmText: '我知道了',
                confirmColor: '#C67B4B'
              });
              this.loadData();
            } else {
              wx.showToast({ title: result.errMsg || '创建失败', icon: 'none' });
            }
          } catch (err) {
            wx.hideLoading();
            console.error('创建家庭组失败:', err);
            wx.showToast({ title: '创建失败，请检查云函数', icon: 'none' });
          }
        }
      }
    });
  },

  // 加入家庭组（使用页面内输入）
  onJoinFamily() {
    const code = (this.data.familyCode || '').trim().toUpperCase();
    if (code.length !== 6) {
      wx.showToast({ title: '共享码为6位字母或数字', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '加入中...' });
    callJoinFamily(code, this.data.userInfo)
      .then(result => {
        wx.hideLoading();
        if (result.success) {
          const app = getApp();
          app.setFamily(result.familyId, {
            _id: result.familyId,
            code,
            name: result.familyName
          });

          wx.showModal({
            title: '加入成功！🐾',
            content: `你已加入「${result.familyName}」\n\n现在可以与家人同步菜品和菜单了`,
            showCancel: false,
            confirmText: '太好了',
            confirmColor: '#C67B4B'
          });
          this.loadData();
        } else {
          wx.showToast({ title: result.errMsg || '加入失败', icon: 'none' });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('加入家庭组失败:', err);
        wx.showToast({ title: '加入失败，请检查云函数', icon: 'none' });
      });
  },

  // 复制共享码
  onCopyCode() {
    wx.setClipboardData({
      data: this.data.familyCode,
      success: () => {
        wx.showToast({ title: '共享码已复制 🐾', icon: 'success' });
      }
    });
  },

  // 退出家庭组
  onLeaveFamily() {
    wx.showModal({
      title: '退出家庭组',
      content: '确定要退出当前家庭组吗？退出后将无法看到共享的菜品和菜单。',
      confirmColor: '#C67B4B',
      success: (res) => {
        if (res.confirm) {
          const app = getApp();
          app.clearFamily();
          this.setData({ familyInfo: null, familyCode: '' });
          wx.showToast({ title: '已退出家庭组', icon: 'success' });
        }
      }
    });
  },

  // 关于
  onAbout() {
    wx.showModal({
      title: '关于「今天吃什么」',
      content: '🐱 猫主题家庭点菜小程序\n\n版本：v3.0\n\n专为家庭设计，让猫咪帮你决定今天吃什么！\n\n支持家庭组同步、日历翻阅、菜品留言。',
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#C67B4B'
    });
  },

  // 清除缓存
  onClearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '将清除本地缓存数据（不包含云端数据），确定继续？',
      confirmColor: '#C67B4B',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorage({
            success: () => {
              wx.showToast({ title: '缓存已清除', icon: 'success' });
            }
          });
        }
      }
    });
  }
});
