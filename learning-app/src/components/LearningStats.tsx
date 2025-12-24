'use client';

import { 
  ChartBarIcon, 
  ClockIcon, 
  FireIcon, 
  TrophyIcon,
  BookOpenIcon,
  StarIcon,
  AcademicCapIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface StudentProfile {
  id: string;
  name: string;
  grade: string;
  totalStudyTime: number;
  consecutiveDays: number;
  completedAssignments: number;
  averageScore: number;
  subjectAbilities: {
    subject: string;
    score: number;
    level: string;
  }[];
  recentAchievements: {
    title: string;
    description: string;
    date: string;
    icon: string;
  }[];
  monthlyProgress: {
    month: string;
    studyHours: number;
    completedTasks: number;
  }[];
}

interface LearningStatsProps {
  profile: StudentProfile;
}

export default function LearningStats({ profile }: LearningStatsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case '优秀': return 'bg-green-100 text-green-800';
      case '良好': return 'bg-blue-100 text-blue-800';
      case '中等': return 'bg-yellow-100 text-yellow-800';
      case '及格': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">学习统计详情</h3>
      
      {/* 学科成绩表 */}
      <div>
        <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
          <AcademicCapIcon className="w-5 h-5 mr-2" />
          学科成绩分析
        </h4>
        <div className="space-y-2">
          {profile.subjectAbilities.map((subject, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-8 bg-purple-500 rounded-full mr-3"></div>
                <div>
                  <p className="font-medium text-gray-900">{subject.subject}</p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${getLevelColor(subject.level)}`}>
                    {subject.level}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-lg font-bold ${getScoreColor(subject.score)}`}>
                  {subject.score}
                </p>
                <p className="text-xs text-gray-500">分数</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 学习效率指标 */}
      <div>
        <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
          <ChartBarIcon className="w-5 h-5 mr-2" />
          学习效率指标
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">日均学习时长</p>
                <p className="text-xl font-bold text-blue-900">
                  {(profile.totalStudyTime / 30).toFixed(1)}h
                </p>
              </div>
              <ClockIcon className="w-8 h-8 text-blue-500 opacity-50" />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">作业完成率</p>
                <p className="text-xl font-bold text-orange-900">
                  {Math.round((profile.completedAssignments / (profile.completedAssignments + 5)) * 100)}%
                </p>
              </div>
              <DocumentTextIcon className="w-8 h-8 text-orange-500 opacity-50" />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">学习强度</p>
                <p className="text-xl font-bold text-green-900">
                  {profile.consecutiveDays > 7 ? '高强度' : profile.consecutiveDays > 3 ? '中等强度' : '低强度'}
                </p>
              </div>
              <FireIcon className="w-8 h-8 text-green-500 opacity-50" />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">综合评级</p>
                <p className="text-xl font-bold text-purple-900">
                  {profile.averageScore >= 90 ? 'A' : profile.averageScore >= 80 ? 'B' : profile.averageScore >= 70 ? 'C' : 'D'}
                </p>
              </div>
              <StarIcon className="w-8 h-8 text-purple-500 opacity-50" />
            </div>
          </div>
        </div>
      </div>

      {/* 学习建议 */}
      <div>
        <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
          <BookOpenIcon className="w-5 h-5 mr-2" />
          个性化学习建议
        </h4>
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <span>你在数学方面表现优秀，可以尝试更有挑战性的题目</span>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <span>英语成绩有待提高，建议每天增加15分钟阅读练习</span>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <span>保持当前的学习节奏，连续学习{profile.consecutiveDays}天很棒！</span>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <span>平均分{profile.averageScore}分，继续努力冲击更高目标</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}