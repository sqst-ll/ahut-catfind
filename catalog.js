const { apiBaseUrl } = require('../config');

function request(path) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: apiBaseUrl + path, method: 'GET', timeout: 5000,
      success(result) {
        if (result.statusCode >= 200 && result.statusCode < 300) resolve(result.data);
        else reject(new Error(result.data && result.data.error || '猫咪资料暂时无法加载'));
      },
      fail() { reject(new Error('暂时无法连接服务器')); }
    });
  });
}
function list(filters = {}) {
  const query = Object.keys(filters).map(key => encodeURIComponent(key) + '=' + encodeURIComponent(filters[key])).join('&');
  return request('/api/cats?' + query).then(data => {
    if (!data || !Array.isArray(data.cats)) throw new Error('猫咪列表格式不正确');
    return data;
  });
}
function get(id) {
  return request('/api/cats/' + encodeURIComponent(id)).then(data => {
    if (!data || !data.cat || data.cat.id !== id) throw new Error('猫咪档案格式不正确');
    return data.cat;
  });
}
module.exports = { list, get };
