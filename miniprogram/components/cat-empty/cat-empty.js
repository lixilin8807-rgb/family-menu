Component({
  properties: {
    text: {
      type: String,
      value: '这里什么都没有喵~'
    },
    subtext: {
      type: String,
      value: ''
    },
    // v3: 支持自定义插图云文件ID
    image: {
      type: String,
      value: ''
    },
    // v3: 操作按钮
    buttonText: {
      type: String,
      value: ''
    },
    buttonLoading: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    onButtonTap() {
      this.triggerEvent('buttontap');
    }
  }
});
