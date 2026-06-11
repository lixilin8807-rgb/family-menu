/**
 * 云函数：joinFamily — 加入家庭组
 * 输入：{ code, nickName, avatarUrl }
 * 输出：{ success, familyId, familyName }
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const { code, nickName, avatarUrl } = event;
  const openId = cloud.getWXContext().OPENID;

  if (!code || code.trim().length !== 6) {
    return { success: false, errMsg: '共享码格式错误，应为6位' };
  }

  try {
    // 查找家庭组
    const familyRes = await db.collection('families')
      .where({ code: code.trim().toUpperCase() })
      .get();

    if (familyRes.data.length === 0) {
      return { success: false, errMsg: '共享码不存在，请检查' };
    }

    const family = familyRes.data[0];

    // 检查是否已是成员
    const alreadyMember = family.members.some(m => m.openId === openId);
    if (alreadyMember) {
      return { success: false, errMsg: '你已经是该家庭组的成员了' };
    }

    // 添加成员
    await db.collection('families').doc(family._id).update({
      data: {
        members: _.push([{
          openId,
          nickName: nickName || '家庭成员',
          avatarUrl: avatarUrl || '',
          joinTime: new Date()
        }])
      }
    });

    return {
      success: true,
      familyId: family._id,
      familyName: family.name
    };
  } catch (err) {
    console.error('加入家庭组失败:', err);
    return { success: false, errMsg: '加入失败，请稍后重试' };
  }
};
