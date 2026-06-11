/**
 * 云函数：createFamily — 创建家庭组
 * 输入：{ name, nickName, avatarUrl }
 * 输出：{ success, familyId, code }
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 生成 6 位随机共享码（大写字母 + 数字，排除易混淆字符 0/O/I/L/1）
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function generateCode() {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
  }
  return code;
}

exports.main = async (event, context) => {
  const { name, nickName, avatarUrl } = event;
  const openId = cloud.getWXContext().OPENID;

  if (!name || !name.trim()) {
    return { success: false, errMsg: '家庭组名称不能为空' };
  }

  try {
    // 生成唯一共享码（最多重试 10 次）
    let code = generateCode();
    for (let retry = 0; retry < 10; retry++) {
      const exist = await db.collection('families')
        .where({ code })
        .count();
      if (exist.total === 0) break;
      code = generateCode();
    }

    // 创建家庭组文档
    const result = await db.collection('families').add({
      data: {
        name: name.trim(),
        code,
        creatorOpenId: openId,
        members: [{
          openId,
          nickName: nickName || '家庭成员',
          avatarUrl: avatarUrl || '',
          joinTime: new Date()
        }],
        createTime: new Date()
      }
    });

    return {
      success: true,
      familyId: result._id,
      code
    };
  } catch (err) {
    console.error('创建家庭组失败:', err);
    return { success: false, errMsg: '创建失败，请稍后重试' };
  }
};
