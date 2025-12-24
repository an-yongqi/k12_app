'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { ArrowLeftIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { useParams } from 'next/navigation';
import AIAssistant from '@/components/AIAssistant';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  knowledgePoint: string;
  difficulty: 'easy' | 'medium' | 'hard';
  hints: string[];
}

interface PracticeSession {
  subject: string;
  questions: Question[];
  startTime: Date;
  currentQuestionIndex: number;
  userAnswers: number[];
  isCompleted: boolean;
}

const mockQuestions: Question[] = [
  {
    id: 1,
    question: '已知 sin(30°) = ?',
    options: ['1/2', '√3/2', '√2/2', '0'],
    correctAnswer: 0,
    knowledgePoint: '特殊角度三角函数值',
    difficulty: 'easy',
    hints: ['回忆一下30度角的正弦值', '记住常见的特殊角度三角函数值']
  },
  {
    id: 2,
    question: '计算：cos(60°) + sin(30°) = ?',
    options: ['0.5', '1', '1.5', '2'],
    correctAnswer: 1,
    knowledgePoint: '三角函数计算',
    difficulty: 'easy',
    hints: ['先分别计算两个三角函数的值', '然后将结果相加']
  },
  {
    id: 3,
    question: '若 tan(x) = 1，则 x = ? (0° ≤ x ≤ 180°)',
    options: ['45°', '135°', '45°或135°', '90°'],
    correctAnswer: 2,
    knowledgePoint: '正切函数',
    difficulty: 'medium',
    hints: ['tan(x) = 1时，x等于45度加上k倍的180度', '考虑在0-180度范围内的所有解']
  },
  {
    id: 4,
    question: '函数 y = sin(2x) 的最小正周期是？',
    options: ['π', '2π', 'π/2', '4π'],
    correctAnswer: 0,
    knowledgePoint: '三角函数周期性',
    difficulty: 'medium',
    hints: ['对于y=sin(ωx)，周期T=2π/ω', '这里ω=2']
  },
  {
    id: 5,
    question: '在△ABC中，若a=3，b=4，∠C=60°，则c=？',
    options: ['√13', '√25', '√37', '5'],
    correctAnswer: 2,
    knowledgePoint: '余弦定理',
    difficulty: 'medium',
    hints: ['使用余弦定理：c² = a² + b² - 2ab cos(C)', '注意cos(60°)=0.5']
  }
];

const subjectNames: { [key: string]: string } = {
  '1': '数学',
  '2': '物理',
  '3': '化学',
  '4': '语文',
  '5': '英语',
  '6': '生物'
};

export default function PracticeSessionPage() {
  const router = useRouter();
  const params = useParams();
  const subjectId = params.subjectId as string;
  
  const [session, setSession] = useState<PracticeSession>({
    subject: subjectNames[subjectId] || '数学',
    questions: mockQuestions,
    startTime: new Date(),
    currentQuestionIndex: 0,
    userAnswers: [],
    isCompleted: false
  });

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(Math.floor((new Date().getTime() - session.startTime.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [session.startTime]);





  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = session.questions[session.currentQuestionIndex];
  const progress = ((session.currentQuestionIndex + 1) / session.questions.length) * 100;

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...session.userAnswers];
    newAnswers[session.currentQuestionIndex] = selectedAnswer;

    if (session.currentQuestionIndex === session.questions.length - 1) {
      // Last question, complete the session
      setSession({
        ...session,
        userAnswers: newAnswers,
        isCompleted: true
      });
      setShowResult(true);
    } else {
      // Move to next question
      setSession({
        ...session,
        currentQuestionIndex: session.currentQuestionIndex + 1,
        userAnswers: newAnswers
      });
      setSelectedAnswer(null);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    session.userAnswers.forEach((answer, index) => {
      if (answer === session.questions[index].correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      total: session.questions.length,
      score: Math.round((correct / session.questions.length) * 100)
    };
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '简单';
      case 'medium': return '中等';
      case 'hard': return '困难';
      default: return '未知';
    }
  };

  if (showResult) {
    const { correct, total, score } = calculateScore();
    
    return (
      <LayoutWrapper>
        <div className="bg-white min-h-full">
          {/* Header */}
          <div className="bg-white border-b border-gray-200">
            <div className="flex items-center p-4">
              <button
                onClick={() => router.back()}
                className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
              </button>
              <h1 className="text-lg font-semibold text-gray-900">练习结果</h1>
            </div>
          </div>

          {/* Score Display */}
          <div className="p-4 bg-gradient-to-r from-green-500 to-blue-500 text-white text-center">
            <div className="text-5xl font-bold mb-2">{score}分</div>
            <div className="text-green-100 mb-1">答对 {correct} 题，共 {total} 题</div>
            <div className="text-green-200 text-sm">用时 {formatTime(timeElapsed)}</div>
          </div>

          {/* Question Review */}
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">题目回顾</h3>
            
            <div className="space-y-3">
              {session.questions.map((question, index) => {
                const userAnswer = session.userAnswers[index];
                const isCorrect = userAnswer === question.correctAnswer;
                
                return (
                  <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-500">第{index + 1}题</span>
                      <div className="flex items-center">
                        {isCorrect ? (
                          <div className="flex items-center text-green-600">
                            <CheckCircleIcon className="w-5 h-5 mr-1" />
                            <span className="text-sm">正确</span>
                          </div>
                        ) : (
                          <div className="flex items-center text-red-600">
                            <span className="text-sm">错误</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-900 mb-2">{question.question}</div>
                    
                    <div className="space-y-1 text-xs">
                      <div>你的答案：{userAnswer !== undefined ? question.options[userAnswer] : '未作答'}</div>
                      {!isCorrect && (
                        <div>正确答案：{question.options[question.correctAnswer]}</div>
                      )}
                      <div>知识点：{question.knowledgePoint}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 border-t border-gray-200 space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              再次练习
            </button>
            <button
              onClick={() => router.push('/ai/practice')}
              className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
            >
              选择其他学科
            </button>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper>
      <div className="bg-white min-h-full">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
              </button>
              <h1 className="text-lg font-semibold text-gray-900">{session.subject}专项练习</h1>
            </div>
            
            <div className="flex items-center text-sm text-gray-600">
              <ClockIcon className="w-4 h-4 mr-1" />
              {formatTime(timeElapsed)}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>第 {session.currentQuestionIndex + 1} 题</span>
              <span>{session.questions.length} 题</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question */}
        <div className="p-4 mb-20">
          <div className="mb-4">
            <div className="flex items-center mb-3">
              <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                {getDifficultyText(currentQuestion.difficulty)}
              </span>
              <span className="ml-2 text-xs text-gray-500">知识点：{currentQuestion.knowledgePoint}</span>
            </div>
            
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedAnswer === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center">
                  <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                    selectedAnswer === index
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedAnswer === index && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="text-gray-900">{option}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 底部按钮 - 只保留一个 */}
        <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <button
            onClick={handleNext}
            disabled={selectedAnswer === null}
            className={`w-full px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
              selectedAnswer === null
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {session.currentQuestionIndex === session.questions.length - 1 ? '提交答案' : '下一题'}
          </button>
        </div>

        {/* AI Assistant Floating Component */}
        <AIAssistant 
          question={currentQuestion}
          subject={session.subject}
          isOpen={false}
        />
      </div>
    </LayoutWrapper>
  );
}