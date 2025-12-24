import { callLLM } from '@/integrations/llm/llmIntegration';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';
import type { 
  LearningReportData, 
  SubjectMetrics, 
  WeakKnowledgePoint, 
  StrongKnowledgePoint 
} from './learningReportService';

export interface PersonalizedAnalysis {
  overallSummary: string;
  subjectAnalysis: {
    [subject: string]: {
      performance: string;
      recommendations: string[];
      improvementPlan: string;
    };
  };
  keyAchievements: string[];
  focusAreas: string[];
  nextSteps: {
    priority: string;
    action: string;
    timeline: string;
  }[];
  motivationalMessage: string;
}

export class AIAnalysisService {
  /**
   * 生成个性化学习分析
   */
  async generatePersonalizedAnalysis(reportData: LearningReportData): Promise<PersonalizedAnalysis> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(reportData);

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt)
    ];

    const config = {
      model: 'doubao-seed-1-6-thinking-250715',
      temperature: 0.7,
      max_tokens: 2000,
      thinking: 'enabled' as const
    };

    let fullResponse = '';
    try {
      for await (const chunk of callLLM(messages, config)) {
        fullResponse += chunk.content;
      }
    } catch (error) {
      console.error('AI分析生成失败:', error);
      return this.getFallbackAnalysis(reportData);
    }

    try {
      return JSON.parse(fullResponse) as PersonalizedAnalysis;
    } catch (error) {
      console.error('AI响应解析失败:', error);
      console.log('原始响应:', fullResponse);
      return this.parseAnalysisFromText(fullResponse, reportData);
    }
  }

  /**
   * 构建系统提示词
   */
  private buildSystemPrompt(): string {
    return `你是一个专业的教育分析师，专门为学生生成个性化的学习分析报告。你的任务是基于学生的学习数据，提供深刻、鼓励性且可操作的分析。

请严格按照以下JSON格式输出你的分析：

{
  "overallSummary": "对整体学习情况的简短总结，2-3句话",
  "subjectAnalysis": {
    "学科名": {
      "performance": "该学科表现的简要分析",
      "recommendations": ["具体建议1", "具体建议2", "具体建议3"],
      "improvementPlan": "详细的改进计划"
    }
  },
  "keyAchievements": ["成就1", "成就2", "成就3"],
  "focusAreas": ["重点关注领域1", "重点关注领域2"],
  "nextSteps": [
    {
      "priority": "高/中/低",
      "action": "具体行动",
      "timeline": "时间安排"
    }
  ],
  "motivationalMessage": "鼓励性的结束语"
}

分析原则：
1. 语言要亲切、鼓励、积极向上
2. 建议要具体、可执行，符合学生实际情况
3. 既要肯定成绩，也要指出需要改进的地方
4. 优先考虑最重要的改进点
5. 适合手机端阅读，内容精炼有力
6. 关注学习过程中的进步，而不仅仅是分数
7. 提供实用的学习策略和方法`;
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(reportData: LearningReportData): string {
    const { summary, subjectMetrics, weakKnowledgePoints, strongKnowledgePoints, monthlyComparison } = reportData;

    const subjectDetails = subjectMetrics.map(m => 
      `${m.subject}: 准确率${m.accuracy}%, 练习${m.practiceCount}次, 雷达得分${m.radarScore}分, 平均分数${m.averageScore}分`
    ).join('\n');

    const weakPoints = weakKnowledgePoints.map(p => 
      `${p.knowledgePoint}(${p.subject}): 正确率${p.accuracy}%, 尝试${p.totalAttempts}次`
    ).join('\n');

    const strongPoints = strongKnowledgePoints.map(p => 
      `${p.knowledgePoint}(${p.subject}): 正确率${p.accuracy}%, 掌握程度高`
    ).join('\n');

    const comparisonText = monthlyComparison 
      ? `相比上月，正确率${monthlyComparison.accuracyChange > 0 ? '提升' : '下降'}了${Math.abs(monthlyComparison.accuracyChange)}%，练习题目${monthlyComparison.questionsChange > 0 ? '增加' : '减少'}了${Math.abs(monthlyComparison.questionsChange)}题。`
      : '没有上月数据对比。';

    return `请分析以下学生的学习数据，生成个性化分析报告：

**学习概况：**
- 学习期间：${reportData.period}
- 总题数：${summary.totalQuestions}题
- 平均准确率：${summary.averageAccuracy}%
- 学习时长：${Math.round(summary.studyTime / 60)}小时
- 学习学科：${summary.subjectsStudied.join('、')}

**各学科表现：**
${subjectDetails}

**薄弱知识点：**
${weakPoints || '暂无明显薄弱点'}

**强项知识点：**
${strongPoints || '暂无明显强项'}

**月度对比：**
${comparisonText}

**最需要关注的学科：**${summary.needsFocusSubject}
**进步最大的学科：**${summary.topImprovingSubject}

请基于以上数据，为这位学生生成有深度、有温度、有指导意义的个性化学习分析。`;
  }

  /**
   * 备用分析（AI服务不可用时使用）
   */
  private getFallbackAnalysis(reportData: LearningReportData): PersonalizedAnalysis {
    const { summary, subjectMetrics, weakKnowledgePoints } = reportData;
    
    const subjectAnalysis: { [subject: string]: any } = {};
    subjectMetrics.forEach(subject => {
      subjectAnalysis[subject.subject] = {
        performance: `${subject.subject}表现${subject.accuracy >= 80 ? '优秀' : subject.accuracy >= 60 ? '良好' : '需要提升'}，准确率${subject.accuracy}%`,
        recommendations: [
          '继续坚持练习',
          '重点关注错题分析',
          '加强基础知识巩固'
        ],
        improvementPlan: `建议每天花时间练习${subject.subject}，重点关注错误较多的知识点类型`
      };
    });

    return {
      overallSummary: `本学习期间，你完成了${summary.totalQuestions}道题目，平均准确率${summary.averageAccuracy}%，整体表现${summary.averageAccuracy >= 80 ? '优秀' : summary.averageAccuracy >= 60 ? '良好' : '有待提升'}。`,
      subjectAnalysis,
      keyAchievements: [
        `完成${summary.totalQuestions}道题目`,
        `保持${Math.round(summary.studyTime / 60)}小时学习`,
        `涉及${summary.subjectsStudied.length}个学科`
      ],
      focusAreas: weakKnowledgePoints.slice(0, 3).map(p => p.knowledgePoint),
      nextSteps: [
        {
          priority: '高',
          action: '加强薄弱知识点练习',
          timeline: '本周内'
        },
        {
          priority: '中',
          action: '整理错题本',
          timeline: '两周内'
        },
        {
          priority: '低',
          action: '拓展练习范围',
          timeline: '一个月内'
        }
      ],
      motivationalMessage: '学习是一个持续的过程，每一次努力都不会白费。继续加油，你一定可以取得更好的成绩！'
    };
  }

  /**
   * 从文本中解析分析（JSON解析失败时使用）
   */
  private parseAnalysisFromText(text: string, reportData: LearningReportData): PersonalizedAnalysis {
    // 简单的文本解析逻辑
    const lines = text.split('\n').filter(line => line.trim());
    
    return {
      overallSummary: lines[0] || '本月学习情况良好，继续努力！',
      subjectAnalysis: reportData.subjectMetrics.reduce((acc, subject) => {
        acc[subject.subject] = {
          performance: `${subject.subject}准确率${subject.accuracy}%，表现${subject.accuracy >= 80 ? '优秀' : '良好'}`,
          recommendations: ['继续练习', '分析错题', '巩固基础'],
          improvementPlan: `建议加强${subject.subject}的薄弱知识点练习`
        };
        return acc;
      }, {} as { [subject: string]: any }),
      keyAchievements: lines.slice(1, 4).length > 0 ? lines.slice(1, 4) : ['坚持学习', '完成练习', '保持进步'],
      focusAreas: reportData.weakKnowledgePoints.slice(0, 2).map(p => p.knowledgePoint),
      nextSteps: [
        {
          priority: '高',
          action: '针对薄弱点重点练习',
          timeline: '本周'
        },
        {
          priority: '中',
          action: '整理错题',
          timeline: '两周'
        }
      ],
      motivationalMessage: '继续努力，相信你一定可以取得更大进步！'
    };
  }

  /**
   * 生成学科专项分析
   */
  async generateSubjectAnalysis(
    subject: string, 
    subjectMetrics: SubjectMetrics,
    weakPoints: WeakKnowledgePoint[],
    strongPoints: StrongKnowledgePoint[]
  ): Promise<string> {
    const systemPrompt = `你是一个专业的学科分析师，请为特定学科生成简短而深刻的分析报告。
要求：
1. 语言亲切、鼓励、积极
2. 分析具体、有针对性
3. 建议实用、可操作
4. 适合手机端阅读，控制在200字以内`;

    const userPrompt = `请分析以下学科学习情况：

学科：${subject}
准确率：${subjectMetrics.accuracy}%
练习次数：${subjectMetrics.practiceCount}
雷达得分：${subjectMetrics.radarScore}分
平均分数：${subjectMetrics.averageScore}分

薄弱知识点：
${weakPoints.slice(0, 3).map(p => `${p.knowledgePoint}: 正确率${p.accuracy}%`).join(', ')}

强项知识点：
${strongPoints.slice(0, 3).map(p => `${p.knowledgePoint}: 掌握良好`).join(', ')}

请提供简短的分析和建议。`;

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt)
    ];

    const config = {
      model: 'doubao-seed-1-6-thinking-250715',
      temperature: 0.7,
      max_tokens: 500,
      thinking: 'enabled' as const
    };

    try {
      let fullResponse = '';
      for await (const chunk of callLLM(messages, config)) {
        fullResponse += chunk.content;
      }
      return fullResponse.trim();
    } catch (error) {
      console.error('学科分析生成失败:', error);
      return `${subject}表现${subjectMetrics.accuracy >= 80 ? '优秀' : '良好'}，建议继续加强练习，重点关注薄弱知识点。`;
    }
  }
}

export const aiAnalysisService = new AIAnalysisService();