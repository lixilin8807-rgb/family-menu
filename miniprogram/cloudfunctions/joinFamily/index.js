/**
 * 云函数 — 加入家庭组
 * 输入: { code: string }
 * 输出: { familyId: string, familyName: string }
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { code } = event;
  const { OPENID } = cloud.getWXContext();

  if (!code || !code.trim()) {
    return { success: false, errMsg: '请输入共享码' };
  }

  // 查询家庭组
  const res = await db.collection('families').where({ code: code.trim().toUpperCase() }).get();
  if (res.data.length === 0) {
    return { success: false, errMsg: '共享码无效，未找到对应家庭组' };
  }

  const family = res.data[0];

  // 检查是否已是成员
  const isMember = family.members.some(m => m.openId === OPENID);
  if (isMember) {
    return { success: false, errMsg: '你已经是该家庭组的成员了' };
  }

  // 加入家庭组
  await db.collection('families').doc(family._id).update({
    data: {
      members: db.command.push([{
        openId: OPENID,
        nickName: event.nickName || '家庭成员',
        avatarUrl: event.avatarUrl || '',
        joinTime: new Date()
      }])
    }
  });

  return {
    success: true,
    familyId: family._id,
    familyName: family.name
  };
};
