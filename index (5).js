const repo = require('../../services/repository');
const { cats } = require('../../data/cats');
const areas = ['食堂附近', '图书馆附近', '教学楼附近', '操场附近', '其他区域'];
const areaChoices = ['暂不填写', ...areas];
const campusChoices = ['暂不填写', '佳山校区', '秀山校区'];
Page({
  data: { names: ['还不知道它的名字', ...cats.map(c => c.name + ' · ' + c.campus)], catIndex: 0, areas: areaChoices, areaIndex: 0, campuses: campusChoices, campusIndex: 0, visibility: 'private', note: '', photo: '', saving: false },
  onShow() {
    const app = getApp();
    const index = cats.findIndex(c => c.id === app.globalData.encounterCatId);
    if (index >= 0) this.setData({ catIndex: index + 1, campusIndex: campusChoices.indexOf(cats[index].campus), areaIndex: areaChoices.indexOf(cats[index].area) });
    delete app.globalData.encounterCatId;
  },
  selectCat(e) {
    const catIndex = Number(e.detail.value);
    const cat = cats[catIndex - 1];
    this.setData({ catIndex, campusIndex: cat ? campusChoices.indexOf(cat.campus) : 0, areaIndex: cat ? areaChoices.indexOf(cat.area) : 0 });
  },
  selectCampus(e) { this.setData({ campusIndex: Number(e.detail.value) }); },
  selectArea(e) { this.setData({ areaIndex: Number(e.detail.value) }); },
  selectVisibility(e) { this.setData({ visibility: e.currentTarget.dataset.value }); },
  editNote(e) { this.setData({ note: e.detail.value }); },
  choosePhoto() {
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], success: res => {
      const file = res.tempFiles[0];
      if (file.size > 2 * 1024 * 1024) { wx.showToast({ title: '请选择 2MB 以内的图片', icon: 'none' }); return; }
      this.setData({ photo: file.tempFilePath });
    }, fail: e => { if (!String(e.errMsg).includes('cancel')) wx.showToast({ title: '图片读取失败，请重试', icon: 'none' }); } });
  },
  removePhoto() { this.setData({ photo: '' }); },
  async save() {
    if (this.data.saving) return;
    if (!this.data.note.trim() && !this.data.photo) { wx.showToast({ title: '写一段话，或留一张照片吧', icon: 'none' }); return; }
    const draft = { ...this.data };
    this.setData({ saving: true });
    try {
      let photo = draft.photo;
      if (photo) photo = await new Promise((resolve, reject) => wx.getFileSystemManager().saveFile({ tempFilePath: photo, success: res => resolve(res.savedFilePath), fail: reject }));
      const cat = cats[draft.catIndex - 1];
      repo.addPost({ catId: cat ? cat.id : '', campus: draft.campusIndex ? campusChoices[draft.campusIndex] : '', area: draft.areaIndex ? areaChoices[draft.areaIndex] : '', note: draft.note, photo, visibility: draft.visibility });
      this.setData({ note: '', photo: '', visibility: 'private', catIndex: 0, campusIndex: 0, areaIndex: 0 });
      wx.showToast({ title: draft.visibility === 'public' ? '已分享到本机演示广场' : '已保存为私人记录', icon: 'none' });
      wx.switchTab({ url: draft.visibility === 'public' ? '/pages/feed/index' : '/pages/profile/index' });
    } catch (e) { wx.showToast({ title: '保存失败，试试移除照片后重试', icon: 'none' }); }
    finally { this.setData({ saving: false }); }
  }
});
