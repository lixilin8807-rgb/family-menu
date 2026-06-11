Component({
  data: {
    selected: 0,
    list: [
      { pagePath: 'pages/index/index', text: '首页', icon: '🏠' },
      { pagePath: 'pages/menu/menu', text: '菜单', icon: '📋' },
      { pagePath: 'pages/fridge/fridge', text: '冰箱', icon: '🧊' },
      { pagePath: 'pages/mine/mine', text: '我的', icon: '👤' }
    ]
  },

  methods: {
    switchTab(e) {
      const index = e.currentTarget.dataset.index;
      const item = this.data.list[index];
      if (index !== this.data.selected) {
        wx.switchTab({ url: '/' + item.pagePath });
      }
    }
  }
});
