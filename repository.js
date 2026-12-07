const { cats } = require('../data/cats');
const demoComments = require('../data/comments');
const community = require('../data/community');
const feedbackDemo = require('../data/feedback');
const KEY = 'ahut-cats-demo-v1';
const SELF = 'me';
function visibility(value) { return value === 'public' ? 'public' : 'private'; }
function checkVisibility(value) {
  if (value !== 'public' && value !== 'private') throw new Error('请选择公开或仅自己可见');
}
function formatTime(value) {
  const date = new Date(value);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
function read() {
  const value = wx.getStorageSync(KEY);
  const state = value && typeof value === 'object' && Array.isArray(value.favorites) && Array.isArray(value.encounters)
    ? value : { favorites: [], encounters: [] };
  // 旧偶遇只迁移为私密帖子。原字段仍保留，避免丢失旧版记录。
  const posts = Array.isArray(state.posts) ? state.posts : state.encounters.map(e => ({ ...e, authorId: SELF, visibility: 'private' }));
  return {
    ...state,
    posts: posts.map(p => ({ ...p, authorId: SELF, visibility: visibility(p.visibility) })),
    comments: Array.isArray(state.comments) ? state.comments : [],
    postReplies: Array.isArray(state.postReplies) ? state.postReplies : [],
    likedPostIds: Array.isArray(state.likedPostIds) ? state.likedPostIds : [],
    feedbackItems: Array.isArray(state.feedbackItems) ? state.feedbackItems : [],
    feedbackSupportIds: Array.isArray(state.feedbackSupportIds) ? state.feedbackSupportIds : [],
    feedbackReplies: Array.isArray(state.feedbackReplies) ? state.feedbackReplies : [],
    profile: { id: SELF, name: '校园观察员', bio: '在校园里，收藏每一次与猫咪的相遇。', initial: '我', visibility: visibility(state.profile && state.profile.visibility) }
  };
}
function write(value) { wx.setStorageSync(KEY, value); }
function list(filters = {}) {
  const query = String(filters.query || '').trim().toLowerCase();
  return cats.filter(c => (!query || [c.name, c.alias, c.area, c.color].join(' ').toLowerCase().includes(query))
    && (!filters.campus || filters.campus === '全部校区' || c.campus === filters.campus)
    && (!filters.color || filters.color === '全部花色' || c.color === filters.color)
    && (!filters.adopt || c.adopt));
}
function get(id) { return cats.find(c => c.id === id); }
function toggleFavorite(id) {
  if (!get(id)) throw new Error('没有找到这只猫咪');
  const state = read();
  const selected = !state.favorites.includes(id);
  state.favorites = selected ? state.favorites.concat(id) : state.favorites.filter(x => x !== id);
  write(state);
  return selected;
}
function addEncounter(input) {
  if (!get(input.catId)) throw new Error('请选择一只猫咪');
  if (!['食堂附近', '图书馆附近', '教学楼附近', '操场附近', '其他区域'].includes(input.area)) throw new Error('请选择偶遇区域');
  if (!input.note || !input.note.trim()) throw new Error('写一点猫咪当时的状态吧');
  if (input.note.trim().length > 200) throw new Error('记录最多 200 字');
  return addPost({ ...input, visibility: input.visibility || 'private', campus: get(input.catId).campus });
}
function encounters() {
  return ownPosts();
}
function deleteEncounter(id) {
  const state = read();
  state.encounters = state.encounters.filter(e => e.id !== id);
  state.posts = state.posts.filter(p => p.id !== id);
  state.postReplies = state.postReplies.filter(r => r.postId !== id);
  state.likedPostIds = state.likedPostIds.filter(postId => postId !== id);
  write(state);
}
function comments(catId) {
  if (!get(catId)) return [];
  const local = read().comments.filter(c => c.catId === catId).map(c => ({ ...c, isLocal: true }));
  const examples = demoComments.filter(c => c.catId === catId).map(c => ({ ...c, isLocal: false }));
  return local.concat(examples).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(c => {
    const date = new Date(c.createdAt);
    return { ...c, displayTime: `${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` };
  });
}
function addComment(input) {
  if (!get(input.catId)) throw new Error('没有找到这只猫咪');
  const content = String(input.content || '').trim();
  const author = String(input.author || '').trim() || '校园访客';
  if (!content) throw new Error('先写一点想对它说的话吧');
  if (content.length > 200) throw new Error('留言最多 200 字');
  if (author.length > 16) throw new Error('昵称最多 16 字');
  const state = read();
  const comment = { id: 'comment-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9), catId: input.catId, author, content, createdAt: new Date().toISOString() };
  state.comments = [comment, ...state.comments];
  write(state);
  return comment;
}
function deleteComment(catId, id) {
  const state = read();
  if (!state.comments.some(c => c.catId === catId && c.id === id)) throw new Error('没有找到这条本机留言');
  state.comments = state.comments.filter(c => c.catId !== catId || c.id !== id);
  write(state);
}
function profileFor(id, state = read()) {
  return id === SELF ? state.profile : community.profiles.find(p => p.id === id);
}
function enrichPost(post, state, asVisitor = false) {
  const cat = get(post.catId);
  const author = profileFor(post.authorId, state);
  const allReplies = community.replies.concat(state.postReplies).filter(r => r.postId === post.id);
  return {
    ...post, visibility: visibility(post.visibility),
    cat: cat || { id: '', name: '待辨认的猫朋友', icon: 'tabby', tint: 'sage', campus: post.campus || '校区未填写', area: post.area || '区域未填写' },
    knownCat: !!cat, campus: post.campus || (cat && cat.campus) || '', area: post.area || '',
    author: { id: author.id, name: author.name, initial: author.initial },
    isOwner: post.authorId === SELF && !asVisitor,
    isDemo: post.authorId !== SELF,
    visibilityLabel: visibility(post.visibility) === 'public' ? '公开' : '仅自己可见',
    liked: state.likedPostIds.includes(post.id), likeCount: (post.likes || 0) + (state.likedPostIds.includes(post.id) ? 1 : 0),
    replyCount: allReplies.length, displayTime: formatTime(post.createdAt), status: '仅本机保存'
  };
}
function sorted(posts) { return posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); }
function feed(filters = {}) {
  const state = read();
  return sorted(community.posts.concat(state.posts)
    .filter(p => p.visibility === 'public')
    .map(p => enrichPost(p, state))
    .filter(p => (!filters.catId || p.catId === filters.catId)
      && (!filters.campus || filters.campus === '全部校区' || p.campus === filters.campus)
      && (!filters.unknownOnly || !p.knownCat)));
}
function ownPosts() { const state = read(); return sorted(state.posts.map(p => enrichPost(p, state))); }
function addPost(input) {
  const catId = input.catId || '';
  if (catId && !get(catId)) throw new Error('没有找到这只猫咪');
  const note = String(input.note || '').trim();
  if (!note && !input.photo) throw new Error('写一段话，或留一张照片吧');
  if (note.length > 500) throw new Error('帖子最多 500 字');
  const access = input.visibility === undefined ? 'private' : input.visibility;
  checkVisibility(access);
  const state = read();
  const cat = get(catId);
  const post = {
    id: 'post-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9),
    authorId: SELF, catId, note, photo: input.photo || '',
    campus: cat ? cat.campus : (input.campus || ''), area: input.area || '',
    visibility: access, createdAt: new Date().toISOString()
  };
  state.posts = [post, ...state.posts];
  write(state);
  return enrichPost(post, state);
}
function setSpaceVisibility(access) {
  checkVisibility(access);
  const state = read();
  state.profile = { ...state.profile, visibility: access };
  write(state);
}
function setPostVisibility(id, access) {
  checkVisibility(access);
  const state = read();
  if (!state.posts.some(p => p.id === id)) throw new Error('只能修改自己的帖子');
  state.posts = state.posts.map(p => p.id === id ? { ...p, visibility: access } : p);
  write(state);
}
function getPost(id, options = {}) {
  const state = read();
  const post = community.posts.concat(state.posts).find(p => p.id === id);
  if (!post || (post.visibility !== 'public' && (post.authorId !== SELF || options.asVisitor))) return null;
  return enrichPost(post, state, options.asVisitor);
}
function getSpace(id, options = {}) {
  const state = read();
  const profile = profileFor(id, state);
  if (!profile) return null;
  const isOwner = id === SELF && !options.asVisitor;
  const locked = !isOwner && profile.visibility !== 'public';
  // 私密空间在返回页面前就移除简介和帖子列表，不依赖模板遮挡。
  if (locked) return { profile: { id: profile.id, name: profile.name, initial: profile.initial, visibility: 'private' }, isOwner: false, locked: true, posts: [] };
  const posts = community.posts.concat(state.posts).filter(p => p.authorId === id && (isOwner || p.visibility === 'public'));
  return { profile: { ...profile }, isOwner, locked: false, posts: sorted(posts.map(p => enrichPost(p, state, options.asVisitor))) };
}
function postReplies(id, options = {}) {
  if (!getPost(id, options)) return [];
  const state = read();
  return community.replies.concat(state.postReplies).filter(r => r.postId === id).map(r => {
    const author = profileFor(r.authorId, state);
    return { ...r, author: { id: author.id, name: author.name, initial: author.initial }, displayTime: formatTime(r.createdAt), isDemo: r.authorId !== SELF };
  });
}
function addPostReply(id, content) {
  const post = getPost(id);
  if (!post || post.visibility !== 'public') throw new Error('只能讨论公开帖子');
  const text = String(content || '').trim();
  if (!text) throw new Error('先写一点想说的话吧');
  if (text.length > 200) throw new Error('评论最多 200 字');
  const state = read();
  state.postReplies = state.postReplies.concat({ id: 'reply-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9), postId: id, authorId: SELF, content: text, createdAt: new Date().toISOString() });
  write(state);
}
function toggleLike(id) {
  const post = getPost(id);
  if (!post || post.visibility !== 'public') throw new Error('只能点赞公开帖子');
  const state = read();
  state.likedPostIds = state.likedPostIds.includes(id) ? state.likedPostIds.filter(x => x !== id) : state.likedPostIds.concat(id);
  write(state);
}
function feedbackRecords(state) {
  return feedbackDemo.items.concat(state.feedbackItems.map(item => ({
    ...item, authorId: SELF, visibility: item.type === 'suggestion' && item.visibility === 'public' ? 'public' : 'private'
  })));
}
function enrichFeedback(item, state, asVisitor = false) {
  const author = profileFor(item.authorId, state);
  const supported = state.feedbackSupportIds.includes(item.id);
  return {
    ...item, author: { id: author.id, name: author.name, initial: author.initial },
    isOwner: item.authorId === SELF && !asVisitor, isDemo: item.authorId !== SELF,
    statusLabel: feedbackDemo.statusLabels[item.status] || '本机已保存',
    displayTime: formatTime(item.createdAt), supported,
    supportCount: (item.supportCount || 0) + (supported ? 1 : 0),
    replyCount: feedbackDemo.replies.concat(state.feedbackReplies).filter(reply => reply.feedbackId === item.id).length
  };
}
function feedbackList(options = {}) {
  const state = read();
  const items = feedbackRecords(state).filter(item => options.mineOnly
    ? item.authorId === SELF && (!options.asVisitor || item.visibility === 'public')
    : item.visibility === 'public');
  return sorted(items.map(item => enrichFeedback(item, state, options.asVisitor)));
}
function getFeedback(id, options = {}) {
  const state = read();
  const item = feedbackRecords(state).find(value => value.id === id);
  if (!item || (item.visibility !== 'public' && (item.authorId !== SELF || options.asVisitor))) return null;
  return enrichFeedback(item, state, options.asVisitor);
}
function addFeedback(input) {
  if (input.type !== 'suggestion' && input.type !== 'issue') throw new Error('请选择公开建议或私密反馈');
  const title = String(input.title || '').trim();
  const content = String(input.content || '').trim();
  if (!title) throw new Error('先为你的想法写个标题吧');
  if (!content) throw new Error('请再具体描述一下');
  if (title.length > 40) throw new Error('标题最多 40 字');
  if (content.length > 500) throw new Error('描述最多 500 字');
  const state = read();
  const item = {
    id: 'feedback-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9),
    authorId: SELF, type: input.type, visibility: input.type === 'suggestion' ? 'public' : 'private',
    title, content, createdAt: new Date().toISOString(), status: 'local'
  };
  state.feedbackItems = [item, ...state.feedbackItems];
  write(state);
  return enrichFeedback(item, state);
}
function toggleFeedbackSupport(id) {
  const item = getFeedback(id);
  if (!item || item.visibility !== 'public') throw new Error('只能支持公开建议');
  const state = read();
  state.feedbackSupportIds = state.feedbackSupportIds.includes(id)
    ? state.feedbackSupportIds.filter(value => value !== id) : state.feedbackSupportIds.concat(id);
  write(state);
}
function feedbackReplies(id, options = {}) {
  const item = getFeedback(id, options);
  if (!item || item.visibility !== 'public') return [];
  const state = read();
  return feedbackDemo.replies.concat(state.feedbackReplies).filter(reply => reply.feedbackId === id).map(reply => {
    const author = profileFor(reply.authorId, state);
    return { ...reply, author: { id: author.id, name: author.name, initial: author.initial }, isDemo: reply.authorId !== SELF, displayTime: formatTime(reply.createdAt) };
  });
}
function addFeedbackReply(id, content) {
  const item = getFeedback(id);
  if (!item || item.visibility !== 'public') throw new Error('只能讨论公开建议');
  const text = String(content || '').trim();
  if (!text) throw new Error('先写一点你的想法吧');
  if (text.length > 200) throw new Error('讨论内容最多 200 字');
  const state = read();
  state.feedbackReplies = state.feedbackReplies.concat({ id: 'feedback-reply-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9), feedbackId: id, authorId: SELF, content: text, createdAt: new Date().toISOString() });
  write(state);
}
module.exports = { list, get, read, toggleFavorite, addEncounter, encounters, deleteEncounter, comments, addComment, deleteComment, feed, ownPosts, addPost, setSpaceVisibility, setPostVisibility, getPost, getSpace, postReplies, addPostReply, toggleLike, feedbackList, getFeedback, addFeedback, toggleFeedbackSupport, feedbackReplies, addFeedbackReply };
