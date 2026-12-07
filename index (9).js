const repo = require('../../services/repository');
const { campuses } = require('../../data/cats');
Page({
  data: { posts: [], campuses, campus: '全部校区', unknownOnly: false },
  onShow() { this.refresh(); wx.setNavigationBarTitle({ title: '猫咪广场' }); },
  refresh() { this.setData({ posts: repo.feed({ campus: this.data.campus, unknownOnly: this.data.unknownOnly }) }); },
  selectCampus(e) { this.setData({ campus: e.currentTarget.dataset.name }); this.refresh(); },
  toggleUnknown() { this.setData({ unknownOnly: !this.data.unknownOnly }); this.refresh(); },
  openPost(e) { wx.navigateTo({ url: '/pages/post/index?id=' + e.currentTarget.dataset.id }); },
  openSpace(e) { wx.navigateTo({ url: '/pages/space/index?id=' + e.currentTarget.dataset.user }); },
  write() { wx.switchTab({ url: '/pages/encounters/index' }); }
});
