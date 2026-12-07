// 社区布局的演示人物和帖子，不代表真实用户或真实校园记录。
const profiles = [
  { id: 'demo-leaf', name: '小叶同学', bio: '把路上遇到的小美好记下来。', visibility: 'public', initial: '叶' },
  { id: 'demo-rice', name: '饭团', bio: '慢慢走，轻声看猫。', visibility: 'private', initial: '团' }
];
const posts = [
  { id: 'demo-post-sun', authorId: 'demo-leaf', catId: 'orange', campus: '佳山校区', area: '食堂附近', note: '今天的阳光被大橘承包了。路过时它抬头看了我一眼，然后继续认真晒太阳。', createdAt: '2026-12-06T16:20:00+08:00', visibility: 'public', likes: 8 },
  { id: 'demo-post-calico', authorId: 'demo-rice', catId: 'calico', campus: '佳山校区', area: '图书馆附近', note: '第一次遇见三花，远远陪它坐了一会儿。大家见过它主动靠近人吗？', createdAt: '2026-12-06T11:10:00+08:00', visibility: 'public', likes: 5 },
  { id: 'demo-post-unknown', authorId: 'demo-leaf', catId: '', campus: '秀山校区', area: '教学楼附近', note: '遇到一位还叫不上名字的猫朋友。先把这次相遇记下来，等认识它以后再补名字。', createdAt: '2026-12-05T18:30:00+08:00', visibility: 'public', likes: 3 }
];
const replies = [
  { id: 'demo-reply-1', postId: 'demo-post-sun', authorId: 'demo-rice', content: '好像整个下午都属于它了。', createdAt: '2026-12-06T17:00:00+08:00' },
  { id: 'demo-reply-2', postId: 'demo-post-calico', authorId: 'demo-leaf', content: '慢慢来，能安静陪着它也很开心。', createdAt: '2026-12-06T12:10:00+08:00' }
];
module.exports = { profiles, posts, replies };
