const repo = require('../../services/repository');
const catalog = require('../../services/catalog');
Page({
  data: { cat: null, favorite: false, records: [], communityPosts: [], comments: [], commentAuthor: '', commentText: '', commentSaving: false },
  onLoad(query) { this.catId = query.id; },
  onShow() {
    const version = this.loadVersion = (this.loadVersion || 0) + 1;
    const cat = repo.get(this.catId);
    this.setData({ cat: cat || null, favorite: repo.read().favorites.includes(this.catId), records: repo.encounters().filter(e => e.catId === this.catId), communityPosts: this.catId ? repo.feed({ catId: this.catId }) : [], comments: repo.comments(this.catId) });
    wx.setNavigationBarTitle({ title: cat ? cat.name + '的猫咪档案' : '猫咪未找到' });
    return catalog.get(this.catId).then(result => {
      if (version !== this.loadVersion) return;
      this.setData({ cat: result });
      wx.setNavigationBarTitle({ title: result.name + '的猫咪档案' });
    }).catch(() => {
      if (cat && version === this.loadVersion && typeof wx.showToast === 'function') wx.showToast({ title: '连接失败，暂显示本机演示资料', icon: 'none' });
    });
  },
  onHide() { this.loadVersion = (this.loadVersion || 0) + 1; },
  onUnload() { this.onHide(); },
  toggleFavorite() {
    try {
      const favorite = repo.toggleFavorite(this.catId);
      this.setData({ favorite });
      wx.showToast({ title: favorite ? '已关注这位猫朋友' : '已取消关注', icon: 'none' });
    } catch (e) { wx.showToast({ title: '保存失败，请检查本机存储', icon: 'none' }); }
  },
  record() { getApp().globalData.encounterCatId = this.catId; wx.switchTab({ url: '/pages/encounters/index' }); },
  openPost(e) { wx.navigateTo({ url: '/pages/post/index?id=' + e.currentTarget.dataset.id }); },
  editCommentAuthor(e) { this.setData({ commentAuthor: e.detail.value }); },
  editComment(e) { this.setData({ commentText: e.detail.value }); },
  postComment() {
    if (this.data.commentSaving) return;
    if (!this.data.commentText.trim()) { wx.showToast({ title: '先写一点想对它说的话吧', icon: 'none' }); return; }
    if (this.data.commentText.trim().length > 200 || this.data.commentAuthor.trim().length > 16) {
      wx.showToast({ title: '留言最多200字，昵称最多16字', icon: 'none' }); return;
    }
    this.setData({ commentSaving: true });
    try {
      repo.addComment({ catId: this.catId, author: this.data.commentAuthor, content: this.data.commentText });
      this.setData({ comments: repo.comments(this.catId), commentText: '' });
      wx.showToast({ title: '留言已保存到本机', icon: 'none' });
    } catch (error) {
      wx.showToast({ title: '保存失败，请稍后重试', icon: 'none' });
    } finally { this.setData({ commentSaving: false }); }
  },
  deleteComment(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({ title: '删除这条本机留言？', content: '删除后无法恢复，演示留言不会受影响。', confirmText: '删除', success: result => {
      if (!result.confirm) return;
      try {
        repo.deleteComment(this.catId, id);
        this.setData({ comments: repo.comments(this.catId) });
        wx.showToast({ title: '留言已删除', icon: 'none' });
      } catch (error) { wx.showToast({ title: '删除失败，请重试', icon: 'none' }); }
    } });
  },
  back() { wx.switchTab({ url: '/pages/cats/index' }); }
});
