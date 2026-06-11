Component({
  properties: {
    name: { type: String, value: '' },
    image: { type: String, value: '' },
    categoryIcon: { type: String, value: '' },
    categoryLabel: { type: String, value: '' },
    tagBgColor: { type: String, value: '' },
    tagColor: { type: String, value: '' },
    showAddBtn: { type: Boolean, value: false },
    dishData: { type: Object, value: {} }
  },

  methods: {
    onTap() {
      this.triggerEvent('tap', { dish: this.data.dishData });
    },
    onAdd() {
      this.triggerEvent('add', { dish: this.data.dishData });
    }
  }
});
