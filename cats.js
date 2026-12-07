// 全部为设计演示数据；校区、地标和猫咪身份尚未经过实地核实。
const cats = [
  { id: 'orange', name: '大橘', alias: '食堂编外试吃员', color: '橘猫', gender: '男生', campus: '佳山校区', area: '食堂附近', nature: '亲人', neutered: '已绝育', adopt: false, icon: 'orange', x: 31, y: 66, intro: '一只把晒太阳当作正经工作的橘猫。听见饭点的脚步声，就会慢悠悠地抬起头。', feature: '橘色条纹，胸口有一小块白毛。', guide: '先让它闻闻你的手，愿意靠近时再轻轻互动。', time: '12月06日 16:20', seen: '在花坛边晒太阳', tint: 'peach' },
  { id: 'calico', name: '三花', alias: '草地上的小画家', color: '三花', gender: '女生', campus: '佳山校区', area: '图书馆附近', nature: '慢热', neutered: '待确认', adopt: true, icon: 'calico', x: 65, y: 36, intro: '喜欢安静地坐在草地上，像在观察每一个路过的人。给她一点耐心，也许会换来一次主动靠近。', feature: '黑橘白三色，鼻头右侧有橘色斑块。', guide: '保持一点距离，安静陪伴，不要突然伸手。', time: '12月06日 11:10', seen: '从图书馆旁的小路经过', tint: 'sand' },
  { id: 'black', name: '小黑', alias: '晚自习巡逻队长', color: '黑猫', gender: '男生', campus: '秀山校区', area: '教学楼附近', nature: '怕生', neutered: '已绝育', adopt: false, icon: 'black', x: 47, y: 29, intro: '白天喜欢躲在树荫里，傍晚才开始自己的校园散步。远远看见他的身影，也是一种小幸运。', feature: '全身黑色，眼睛是明亮的黄绿色。', guide: '远远观察即可，请不要追赶或围堵。', time: '12月05日 18:30', seen: '坐在教学楼后面的台阶上', tint: 'sage' },
  { id: 'white', name: '年糕', alias: '图书馆的安静读者', color: '白猫', gender: '女生', campus: '秀山校区', area: '图书馆附近', nature: '温顺', neutered: '待确认', adopt: true, icon: 'white', x: 71, y: 54, intro: '像一团软软的年糕，喜欢在长椅旁打盹。看到她休息时，请把脚步放轻一些。', feature: '白色毛发，额头有一小撮浅灰色。', guide: '不要打扰睡觉中的猫咪，也不要随意抱起。', time: '12月05日 14:40', seen: '趴在长椅旁休息', tint: 'rose' },
  { id: 'tabby', name: '花生', alias: '操场边的风纪委员', color: '狸花', gender: '男生', campus: '佳山校区', area: '操场附近', nature: '活泼', neutered: '已绝育', adopt: false, icon: 'tabby', x: 78, y: 73, intro: '喜欢看同学们运动，偶尔也会跟着落叶跑上几步。是校园里充满精气神的小家伙。', feature: '棕灰色虎斑纹，尾巴有深色环纹。', guide: '互动时不要用手逗咬，可用合适的逗猫玩具。', time: '12月04日 17:05', seen: '在操场外追落叶', tint: 'sand' },
  { id: 'blue', name: '灰灰', alias: '树荫里的午睡专家', color: '灰猫', gender: '待确认', campus: '秀山校区', area: '食堂附近', nature: '慢热', neutered: '待确认', adopt: false, icon: 'blue', x: 28, y: 48, intro: '一只低调的灰色猫咪，常常和树影融在一起。下次经过，不妨多留意一下安静的角落。', feature: '灰色短毛，圆脸，体型偏小。', guide: '让猫咪自己决定距离，不强行接触。', time: '12月04日 12:15', seen: '在树荫里午睡', tint: 'sage' }
];
const campuses = ['全部校区', '佳山校区', '秀山校区'];
const colors = ['全部花色', '橘猫', '三花', '黑猫', '白猫', '狸花', '灰猫'];
module.exports = { cats, campuses, colors };
