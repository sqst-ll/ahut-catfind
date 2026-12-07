// 以下为意见区的设计样例，支持人数和处理回复均为演示内容。
const items = [
  { id: 'demo-feedback-photos', authorId: 'demo-leaf', type: 'suggestion', visibility: 'public', title: '希望一次相遇可以放多张照片', content: '有时会拍到一组很有意思的动作，希望能在同一个帖子里放几张照片，完整记录这次相遇。', status: 'discussing', createdAt: '2026-12-06T14:00:00+08:00', supportCount: 6, teamReply: '示例回复：想法已进入讨论，也欢迎补充你最常用的发图场景。' },
  { id: 'demo-feedback-filter', authorId: 'demo-rice', type: 'suggestion', visibility: 'public', title: '想按猫咪回看自己的相遇手记', content: '希望在我的空间里选中一只猫，就能看到自己和它的全部故事。', status: 'planned', createdAt: '2026-12-05T10:20:00+08:00', supportCount: 4, teamReply: '示例回复：展示为“计划改进”的样式；这不是实际开发排期。' },
  { id: 'demo-feedback-visibility', authorId: 'demo-leaf', type: 'suggestion', visibility: 'public', title: '发帖时清楚说明谁能看到', content: '希望把公开分享和私人记录的选择说明白，避免把只想自己看的内容发出去。', status: 'completed', createdAt: '2026-12-04T09:00:00+08:00', supportCount: 9, teamReply: '示例回复：对应的可见范围选择已经在当前前端中展示，这里演示完成状态。' }
];
const replies = [
  { id: 'demo-feedback-reply-1', feedbackId: 'demo-feedback-photos', authorId: 'demo-rice', content: '我也想把几张连续的照片放在一起。', createdAt: '2026-12-06T15:10:00+08:00' }
];
const statusLabels = { local: '本机已保存', discussing: '讨论中', planned: '计划改进', completed: '已完成' };
module.exports = { items, replies, statusLabels };
