import { getDb } from '../db';
import { knowledgePoints } from '../shared/schema';
import { eq } from 'drizzle-orm';

export async function initializeKnowledgePoints() {
  const db = await getDb();
  
  try {
    // 检查表是否存在，如果存在则清空现有知识点数据
    try {
      await db.delete(knowledgePoints);
    } catch (error) {
      console.log('知识点表不存在或已清空，继续初始化...');
    }
    
    // 初中数学知识点数据
    const mathKnowledgePoints = [
      // 初中一年级上学期数学 - 相交线与平行线
      {
        name: "相交线与平行线",
        level: 1,
        path: "相交线与平行线",
        subject: "数学",
        grade: "初中一年级",
        description: "学习相交线和平行线的基本概念、性质和判定方法",
        sortOrder: 1
      },
      {
        name: "相交线的概念与性质",
        level: 2,
        path: "相交线与平行线/相交线的概念与性质",
        subject: "数学",
        grade: "初中一年级",
        description: "理解相交线的定义，掌握对顶角、邻补角的概念和性质",
        sortOrder: 1
      },
      {
        name: "对顶角、邻补角",
        level: 2,
        path: "相交线与平行线/对顶角、邻补角",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握对顶角相等、邻补角互补的性质",
        sortOrder: 2
      },
      {
        name: "垂线及其性质",
        level: 2,
        path: "相交线与平行线/垂线及其性质",
        subject: "数学",
        grade: "初中一年级",
        description: "理解垂线的概念，掌握垂线的性质和作图方法",
        sortOrder: 3
      },
      {
        name: "平行线的判定",
        level: 2,
        path: "相交线与平行线/平行线的判定",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握平行线的判定定理和证明方法",
        sortOrder: 4
      },
      {
        name: "平行线的性质",
        level: 2,
        path: "相交线与平行线/平行线的性质",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握平行线的性质定理和应用",
        sortOrder: 5
      },
      {
        name: "平行线与角的综合应用",
        level: 2,
        path: "相交线与平行线/平行线与角的综合应用",
        subject: "数学",
        grade: "初中一年级",
        description: "综合运用平行线和角的知识解决复杂问题",
        sortOrder: 6
      },

      // 实数
      {
        name: "实数",
        level: 1,
        path: "实数",
        subject: "数学",
        grade: "初中一年级",
        description: "学习实数的概念、分类和运算",
        sortOrder: 2
      },
      {
        name: "有理数的回顾与扩展",
        level: 2,
        path: "实数/有理数的回顾与扩展",
        subject: "数学",
        grade: "初中一年级",
        description: "复习有理数的概念和运算，扩展到整数和分数",
        sortOrder: 1
      },
      {
        name: "无理数的概念",
        level: 2,
        path: "实数/无理数的概念",
        subject: "数学",
        grade: "初中一年级",
        description: "理解无理数的概念和表示方法",
        sortOrder: 2
      },
      {
        name: "实数的分类",
        level: 2,
        path: "实数/实数的分类",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握实数的分类系统和各类实数的特征",
        sortOrder: 3
      },
      {
        name: "数轴上的实数",
        level: 2,
        path: "实数/数轴上的实数",
        subject: "数学",
        grade: "初中一年级",
        description: "理解实数与数轴上点的一一对应关系",
        sortOrder: 4
      },
      {
        name: "实数的大小比较",
        level: 2,
        path: "实数/实数的大小比较",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握实数大小比较的方法和规则",
        sortOrder: 5
      },
      {
        name: "实数的运算",
        level: 2,
        path: "实数/实数的运算",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握实数的四则运算和运算律",
        sortOrder: 6
      },

      // 一元一次不等式组
      {
        name: "一元一次不等式组",
        level: 1,
        path: "一元一次不等式组",
        subject: "数学",
        grade: "初中一年级",
        description: "学习不等式和不等式组的概念、解法",
        sortOrder: 3
      },
      {
        name: "不等式的概念与性质",
        level: 2,
        path: "一元一次不等式组/不等式的概念与性质",
        subject: "数学",
        grade: "初中一年级",
        description: "理解不等式的概念，掌握不等式的基本性质",
        sortOrder: 1
      },
      {
        name: "解一元一次不等式",
        level: 2,
        path: "一元一次不等式组/解一元一次不等式",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握一元一次不等式的解法步骤",
        sortOrder: 2
      },
      {
        name: "不等式的解集表示",
        level: 2,
        path: "一元一次不等式组/不等式的解集表示",
        subject: "数学",
        grade: "初中一年级",
        description: "学会用数轴和不等号表示不等式的解集",
        sortOrder: 3
      },
      {
        name: "解一元一次不等式组",
        level: 2,
        path: "一元一次不等式组/解一元一次不等式组",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握一元一次不等式组的解法",
        sortOrder: 4
      },
      {
        name: "不等式组的实际应用",
        level: 2,
        path: "一元一次不等式组/不等式组的实际应用",
        subject: "数学",
        grade: "初中一年级",
        description: "运用不等式组解决实际应用问题",
        sortOrder: 5
      },

      // 平面直角坐标系
      {
        name: "平面直角坐标系",
        level: 1,
        path: "平面直角坐标系",
        subject: "数学",
        grade: "初中一年级",
        description: "学习平面直角坐标系的概念和应用",
        sortOrder: 4
      },
      {
        name: "平面直角坐标系的建立",
        level: 2,
        path: "平面直角坐标系/平面直角坐标系的建立",
        subject: "数学",
        grade: "初中一年级",
        description: "理解平面直角坐标系的构成和建立方法",
        sortOrder: 1
      },
      {
        name: "有序数对",
        level: 2,
        path: "平面直角坐标系/有序数对",
        subject: "数学",
        grade: "初中一年级",
        description: "理解有序数对的概念和表示方法",
        sortOrder: 2
      },
      {
        name: "点在坐标系中的位置",
        level: 2,
        path: "平面直角坐标系/点在坐标系中的位置",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握点与有序数对的对应关系",
        sortOrder: 3
      },
      {
        name: "各象限内点的特征",
        level: 2,
        path: "平面直角坐标系/各象限内点的特征",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握各象限内点的坐标特征和符号规律",
        sortOrder: 4
      },
      {
        name: "坐标方法的简单应用",
        level: 2,
        path: "平面直角坐标系/坐标方法的简单应用",
        subject: "数学",
        grade: "初中一年级",
        description: "运用坐标方法解决简单的几何问题",
        sortOrder: 5
      },

      // 二元一次方程组
      {
        name: "二元一次方程组",
        level: 1,
        path: "二元一次方程组",
        subject: "数学",
        grade: "初中一年级",
        description: "学习二元一次方程组的概念和解法",
        sortOrder: 5
      },
      {
        name: "二元一次方程的概念",
        level: 2,
        path: "二元一次方程组/二元一次方程的概念",
        subject: "数学",
        grade: "初中一年级",
        description: "理解二元一次方程的定义和特征",
        sortOrder: 1
      },
      {
        name: "二元一次方程组的概念",
        level: 2,
        path: "二元一次方程组/二元一次方程组的概念",
        subject: "数学",
        grade: "初中一年级",
        description: "理解二元一次方程组的构成和解的概念",
        sortOrder: 2
      },
      {
        name: "代入消元法",
        level: 2,
        path: "二元一次方程组/代入消元法",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握用代入消元法解二元一次方程组",
        sortOrder: 3
      },
      {
        name: "加减消元法",
        level: 2,
        path: "二元一次方程组/加减消元法",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握用加减消元法解二元一次方程组",
        sortOrder: 4
      },
      {
        name: "方程组的解及其意义",
        level: 2,
        path: "二元一次方程组/方程组的解及其意义",
        subject: "数学",
        grade: "初中一年级",
        description: "理解方程组解的几何意义和应用",
        sortOrder: 5
      },
      {
        name: "方程组的实际应用",
        level: 2,
        path: "二元一次方程组/方程组的实际应用",
        subject: "数学",
        grade: "初中一年级",
        description: "运用二元一次方程组解决实际问题",
        sortOrder: 6
      },

      // 数据的收集、整理与描述
      {
        name: "数据的收集、整理与描述",
        level: 1,
        path: "数据的收集、整理与描述",
        subject: "数学",
        grade: "初中一年级",
        description: "学习数据收集、整理和描述的基本方法",
        sortOrder: 6
      },
      {
        name: "数据的收集方法",
        level: 2,
        path: "数据的收集、整理与描述/数据的收集方法",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握数据的收集方法和技巧",
        sortOrder: 1
      },
      {
        name: "数据的整理与分类",
        level: 2,
        path: "数据的收集、整理与描述/数据的整理与分类",
        subject: "数学",
        grade: "初中一年级",
        description: "学会对数据进行整理、分类和汇总",
        sortOrder: 2
      },
      {
        name: "统计表",
        level: 2,
        path: "数据的收集、整理与描述/统计表",
        subject: "数学",
        grade: "初中一年级",
        description: "掌握统计表的制作和阅读方法",
        sortOrder: 3
      },
      {
        name: "条形统计图",
        level: 2,
        path: "数据的收集、整理与描述/条形统计图",
        subject: "数学",
        grade: "初中一年级",
        description: "学会制作和解读条形统计图",
        sortOrder: 4
      },
      {
        name: "折线统计图",
        level: 2,
        path: "数据的收集、整理与描述/折线统计图",
        subject: "数学",
        grade: "初中一年级",
        description: "学会制作和解读折线统计图",
        sortOrder: 5
      },
      {
        name: "扇形统计图",
        level: 2,
        path: "数据的收集、整理与描述/扇形统计图",
        subject: "数学",
        grade: "初中一年级",
        description: "学会制作和解读扇形统计图",
        sortOrder: 6
      },

      // 初中语文知识点
      {
        name: "现代文阅读",
        level: 1,
        path: "现代文阅读",
        subject: "语文",
        grade: "初中一年级",
        description: "培养现代文阅读理解能力",
        sortOrder: 1
      },
      {
        name: "记叙文阅读",
        level: 2,
        path: "现代文阅读/记叙文阅读",
        subject: "语文",
        grade: "初中一年级",
        description: "掌握记叙文的阅读方法和技巧",
        sortOrder: 1
      },
      {
        name: "说明文阅读",
        level: 2,
        path: "现代文阅读/说明文阅读",
        subject: "语文",
        grade: "初中一年级",
        description: "掌握说明文的阅读方法和技巧",
        sortOrder: 2
      },
      {
        name: "议论文阅读",
        level: 2,
        path: "现代文阅读/议论文阅读",
        subject: "语文",
        grade: "初中一年级",
        description: "掌握议论文的阅读方法和技巧",
        sortOrder: 3
      },

      // 初中英语知识点
      {
        name: "词汇",
        level: 1,
        path: "词汇",
        subject: "英语",
        grade: "初中一年级",
        description: "学习和掌握基础词汇",
        sortOrder: 1
      },
      {
        name: "名词",
        level: 2,
        path: "词汇/名词",
        subject: "英语",
        grade: "初中一年级",
        description: "掌握名词的用法和变化规则",
        sortOrder: 1
      },
      {
        name: "动词",
        level: 2,
        path: "词汇/动词",
        subject: "英语",
        grade: "初中一年级",
        description: "掌握动词的用法和时态变化",
        sortOrder: 2
      },
      {
        name: "形容词和副词",
        level: 2,
        path: "词汇/形容词和副词",
        subject: "英语",
        grade: "初中一年级",
        description: "掌握形容词和副词的用法",
        sortOrder: 3
      },

      // 初中物理知识点
      {
        name: "力学",
        level: 1,
        path: "力学",
        subject: "物理",
        grade: "初中二年级",
        description: "学习力学基础知识",
        sortOrder: 1
      },
      {
        name: "运动的描述",
        level: 2,
        path: "力学/运动的描述",
        subject: "物理",
        grade: "初中二年级",
        description: "学习机械运动和参照物",
        sortOrder: 1
      },
      {
        name: "速度",
        level: 2,
        path: "力学/速度",
        subject: "物理",
        grade: "初中二年级",
        description: "学习速度的概念和计算",
        sortOrder: 2
      },
      {
        name: "力和运动",
        level: 2,
        path: "力学/力和运动",
        subject: "物理",
        grade: "初中二年级",
        description: "学习力的概念和牛顿第一定律",
        sortOrder: 3
      },

      // 初中化学知识点
      {
        name: "化学基础",
        level: 1,
        path: "化学基础",
        subject: "化学",
        grade: "初中三年级",
        description: "学习化学基础知识",
        sortOrder: 1
      },
      {
        name: "物质的变化和性质",
        level: 2,
        path: "化学基础/物质的变化和性质",
        subject: "化学",
        grade: "初中三年级",
        description: "区分物理变化和化学变化",
        sortOrder: 1
      },
      {
        name: "化学实验基本操作",
        level: 2,
        path: "化学基础/化学实验基本操作",
        subject: "化学",
        grade: "初中三年级",
        description: "掌握化学实验的基本技能",
        sortOrder: 2
      },
      {
        name: "空气和氧气",
        level: 2,
        path: "化学基础/空气和氧气",
        subject: "化学",
        grade: "初中三年级",
        description: "学习空气的组成和氧气的性质",
        sortOrder: 3
      }
    ];

    // 首先批量插入所有知识点
    const insertedPoints = [];
    for (const point of mathKnowledgePoints) {
      const result = await db.insert(knowledgePoints).values({
        ...point,
        isActive: true
      }).returning({ id: knowledgePoints.id, name: knowledgePoints.name });
      insertedPoints.push(result[0]);
    }

    // 建立父子关系
    const pointMap = new Map();
    insertedPoints.forEach(point => {
      pointMap.set(point.name, point.id);
    });

    // 更新父子关系
    const parentChildRelations = [
      // 相交线与平行线
      { parent: "相交线与平行线", children: ["相交线的概念与性质", "对顶角、邻补角", "垂线及其性质", "平行线的判定", "平行线的性质", "平行线与角的综合应用"] },
      // 实数
      { parent: "实数", children: ["有理数的回顾与扩展", "无理数的概念", "实数的分类", "数轴上的实数", "实数的大小比较", "实数的运算"] },
      // 一元一次不等式组
      { parent: "一元一次不等式组", children: ["不等式的概念与性质", "解一元一次不等式", "不等式的解集表示", "解一元一次不等式组", "不等式组的实际应用"] },
      // 平面直角坐标系
      { parent: "平面直角坐标系", children: ["平面直角坐标系的建立", "有序数对", "点在坐标系中的位置", "各象限内点的特征", "坐标方法的简单应用"] },
      // 二元一次方程组
      { parent: "二元一次方程组", children: ["二元一次方程的概念", "二元一次方程组的概念", "代入消元法", "加减消元法", "方程组的解及其意义", "方程组的实际应用"] },
      // 数据的收集、整理与描述
      { parent: "数据的收集、整理与描述", children: ["数据的收集方法", "数据的整理与分类", "统计表", "条形统计图", "折线统计图", "扇形统计图"] },
      // 现代文阅读
      { parent: "现代文阅读", children: ["记叙文阅读", "说明文阅读", "议论文阅读"] },
      // 词汇
      { parent: "词汇", children: ["名词", "动词", "形容词和副词"] },
      // 力学
      { parent: "力学", children: ["运动的描述", "速度", "力和运动"] },
      // 化学基础
      { parent: "化学基础", children: ["物质的变化和性质", "化学实验基本操作", "空气和氧气"] }
    ];

    // 更新子知识点的parentId
    for (const relation of parentChildRelations) {
      const parentId = pointMap.get(relation.parent);
      if (parentId) {
        for (const childName of relation.children) {
          const childId = pointMap.get(childName);
          if (childId) {
            await db.update(knowledgePoints)
              .set({ parentId })
              .where(eq(knowledgePoints.id, childId));
          }
        }
      }
    }

    console.log('知识点数据初始化完成，已建立父子关系');
    
  } catch (error) {
    console.error('初始化知识点数据失败:', error);
    throw error;
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  initializeKnowledgePoints()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}