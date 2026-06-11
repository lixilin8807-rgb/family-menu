App({
  onLaunch() {
    // 云开发初始化
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }
    wx.cloud.init({
      env: 'cloud1-d1g86gmgv3e409510',
      traceUser: true
    });

    this.globalData = {
      userInfo: null,
      // v2: 家庭组相关
      familyId: '',       // 当前家庭组 _id，空字符串 = 未加入
      familyInfo: null    // 当前家庭组完整信息
    };

    // 从本地缓存恢复家庭组状态（验证是否仍然有效）
    const cachedFamilyId = wx.getStorageSync('familyId');
    if (cachedFamilyId) {
      const db = wx.cloud.database();
      db.collection('families').doc(cachedFamilyId).get()
        .then(() => {
          this.globalData.familyId = cachedFamilyId;
        })
        .catch(() => {
          // 家庭组已不存在或集合未创建，清除过期缓存
          console.warn('缓存的 familyId 已失效，已清除:', cachedFamilyId);
          wx.removeStorageSync('familyId');
        });
    }
  },

  // 获取用户信息
  getUserInfo() {
    return new Promise((resolve, reject) => {
      if (this.globalData.userInfo) {
        resolve(this.globalData.userInfo);
        return;
      }
      wx.getUserProfile({
        desc: '用于展示头像和昵称',
        success: (res) => {
          this.globalData.userInfo = res.userInfo;
          resolve(res.userInfo);
        },
        fail: (err) => {
          // 用户拒绝授权时使用默认信息
          this.globalData.userInfo = {
            nickName: '猫猫主人',
            avatarUrl: ''
          };
          resolve(this.globalData.userInfo);
        }
      });
    });
  },

  // v2: 获取当前家庭组 ID
  getFamilyId() {
    return this.globalData.familyId || '';
  },

  // v2: 设置家庭组（加入或创建后调用）
  setFamily(familyId, familyInfo) {
    this.globalData.familyId = familyId;
    this.globalData.familyInfo = familyInfo;
    wx.setStorageSync('familyId', familyId);
  },

  // v2: 退出家庭组
  clearFamily() {
    this.globalData.familyId = '';
    this.globalData.familyInfo = null;
    wx.removeStorageSync('familyId');
  }
});
