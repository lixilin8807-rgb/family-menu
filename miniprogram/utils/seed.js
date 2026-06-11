/**
 * 预置菜品批量导入工具
 * 包含 50 道家常菜，一键导入云数据库
 */
const db = wx.cloud.database();
const _ = db.command;

const PRESET_DISHES = [
  // ==================== 荤菜 (12) ====================
  { name: '红烧肉', category: 'meat' },
  { name: '鱼香肉丝', category: 'meat' },
  { name: '宫保鸡丁', category: 'meat' },
  { name: '糖醋排骨', category: 'meat' },
  { name: '回锅肉', category: 'meat' },
  { name: '可乐鸡翅', category: 'meat' },
  { name: '红烧排骨', category: 'meat' },
  { name: '葱爆羊肉', category: 'meat' },
  { name: '京酱肉丝', category: 'meat' },
  { name: '水煮肉片', category: 'meat' },
  { name: '青椒肉丝', category: 'meat' },
  { name: '土豆炖牛肉', category: 'meat' },

  // ==================== 素菜 (12) ====================
  { name: '番茄炒蛋', category: 'veggie' },
  { name: '酸辣土豆丝', category: 'veggie' },
  { name: '麻婆豆腐', category: 'veggie' },
  { name: '手撕包菜', category: 'veggie' },
  { name: '蒜蓉西兰花', category: 'veggie' },
  { name: '干煸四季豆', category: 'veggie' },
  { name: '地三鲜', category: 'veggie' },
  { name: '蚝油生菜', category: 'veggie' },
  { name: '醋溜白菜', category: 'veggie' },
  { name: '蒜苔炒肉', category: 'veggie' },
  { name: '家常豆腐', category: 'veggie' },
  { name: '清炒时蔬', category: 'veggie' },

  // ==================== 汤品 (8) ====================
  { name: '番茄蛋花汤', category: 'soup' },
  { name: '紫菜蛋花汤', category: 'soup' },
  { name: '酸辣汤', category: 'soup' },
  { name: '排骨冬瓜汤', category: 'soup' },
  { name: '玉米排骨汤', category: 'soup' },
  { name: '菌菇汤', category: 'soup' },
  { name: '豆腐青菜汤', category: 'soup' },
  { name: '萝卜排骨汤', category: 'soup' },

  // ==================== 主食 (8) ====================
  { name: '蛋炒饭', category: 'staple' },
  { name: '扬州炒饭', category: 'staple' },
  { name: '番茄鸡蛋面', category: 'staple' },
  { name: '炸酱面', category: 'staple' },
  { name: '葱油拌面', category: 'staple' },
  { name: '饺子', category: 'staple' },
  { name: '馄饨', category: 'staple' },
  { name: '鸡蛋灌饼', category: 'staple' },

  // ==================== 小吃 (6) ====================
  { name: '春卷', category: 'snack' },
  { name: '煎饺', category: 'snack' },
  { name: '葱油饼', category: 'snack' },
  { name: '凉皮', category: 'snack' },
  { name: '煎饼果子', category: 'snack' },
  { name: '炸鸡翅', category: 'snack' },

  // ==================== 饮品 (4) ====================
  { name: '柠檬水', category: 'drink' },
  { name: '酸梅汤', category: 'drink' },
  { name: '绿豆汤', category: 'drink' },
  { name: '银耳莲子羹', category: 'drink' }
];

/**
 * 批量导入预置菜品到云数据库
 * @param {string} familyId - 可选，导入到指定家庭组
 * @param {function} onProgress - 进度回调 (current, total)
 * @returns {Promise<number>} 成功导入数量
 */
async function seedPresetDishes(familyId, onProgress) {
  const familyIdValue = familyId || '';

  // 先检查已存在的菜品名（避免重复）
  const existing = await db.collection('dishes')
    .where({ isPreset: true, familyId: familyIdValue })
    .get()
    .then(r => r.data.map(d => d.name));

  // 过滤掉已存在的
  const toAdd = PRESET_DISHES.filter(d => !existing.includes(d.name));

  if (toAdd.length === 0) {
    return 0; // 全部已存在
  }

  let imported = 0;

  // 分批添加（微信云数据库批量添加限制）
  for (let i = 0; i < toAdd.length; i++) {
    try {
      await db.collection('dishes').add({
        data: {
          name: toAdd[i].name,
          category: toAdd[i].category,
          image: '',
          link: '',
          familyId: familyIdValue,
          isPreset: true,
          createTime: new Date()
        }
      });
      imported++;
      if (onProgress) {
        onProgress(imported, toAdd.length);
      }
    } catch (err) {
      console.error(`导入「${toAdd[i].name}」失败:`, err);
    }
  }

  return imported;
}

module.exports = { seedPresetDishes, PRESET_DISHES };
