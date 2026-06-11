/**
 * 云函数 — 创建家庭组
 * 输入: { name: string }
 * 输出: { code: string, familyId: string }
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 生成 6 位随机共享码（大写字母+数字）
function generateCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

exports.main = async (event, context) => {
  const { name } = event;
  const { OPENID } = cloud.getWXContext();

  if (!name || !name.trim()) {
    return { success: false, errMsg: '家庭组名称不能为空' };
  }

  // 生成唯一共享码（最多重试 10 次）
  let code;
  for (let i = 0; i < 10; i++) {
    code = generateCode();
    const existing = await db.collection('families').where({ code }).count();
    if (existing.total === 0) break;
  }

  // 创建家庭组文档
  const result = await db.collection('families').add({
    data: {
      name: name.trim(),
      code,
      creatorOpenId: OPENID,
      members: [{
        openId: OPENID,
        nickName: event.nickName || '家庭成员',
        avatarUrl: event.avatarUrl || '',
        joinTime: new Date()
      }],
      createTime: new Date()
    }
  });

  return {
    success: true,
    code,
    familyId: result._id
  };
};
