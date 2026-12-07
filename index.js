const repo = require('../../services/repository');
const catalog = require('../../services/catalog');
const { campuses, colors } = require('../../data/cats');
Page({
  data: { cats: [], query: '', campus: '全部校区', campusIndex: 0, campuses, colors, colorIndex: 0, adopt: false, total: 6, adoptionTotal: 2 },
  onShow() { this.refresh(); },
  onHide() { this.loadVersion = (this.loadVersion || 0) + 1; },
  onUnload() { this.onHide(); },
  refresh() {
    const filters = { query: this.data.query, campus: this.data.campus, color: colors[this.data.colorIndex], adopt: this.data.adopt };
    const version = this.loadVersion = (this.loadVersion || 0) + 1;
    this.setData({ cats: repo.list(filters) });
    return catalog.list(filters).then(result => {
      if (version === this.loadVersion) this.setData({ cats: result.cats, total: result.total, adoptionTotal: result.adoptionTotal });
    }).catch(() => {
      if (version === this.loadVersion && typeof wx.showToast === 'function') wx.showToast({ title: '连接失败，暂显示本机演示资料', icon: 'none' });
    });
  },
  search(e) { this.setData({ query: e.detail.value }); this.refresh(); },
  selectCampus(e) { this.setData({ campus: e.currentTarget.dataset.name }); this.refresh(); },
  selectColor(e) { this.setData({ colorIndex: Number(e.detail.value) }); this.refresh(); },
  toggleAdopt() { this.setData({ adopt: !this.data.adopt }); this.refresh(); },
  reset() { this.setData({ query: '', campus: '全部校区', colorIndex: 0, adopt: false }); this.refresh(); },
  open(e) { wx.navigateTo({ url: '/pages/detail/index?id=' + e.currentTarget.dataset.id }); },
  openMap() { wx.switchTab({ url: '/pages/feed/index' }); }
});
