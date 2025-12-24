'use client';

import { useEffect, useRef } from 'react';

interface MonthProgress {
  month: string;
  studyHours: number;
  completedTasks: number;
}

interface StudyProgressProps {
  data: MonthProgress[];
}

export default function StudyProgress({ data }: StudyProgressProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布大小
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const padding = 40;
    const chartWidth = rect.width - padding * 2;
    const chartHeight = rect.height - padding * 2;

    // 清除画布
    ctx.clearRect(0, 0, rect.width, rect.height);

    // 找出最大值
    const maxHours = Math.max(...data.map(d => d.studyHours));
    const maxTasks = Math.max(...data.map(d => d.completedTasks));
    const maxValue = Math.max(maxHours, maxTasks);

    // 绘制坐标轴
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    
    // Y轴
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + chartHeight);
    ctx.stroke();
    
    // X轴
    ctx.beginPath();
    ctx.moveTo(padding, padding + chartHeight);
    ctx.lineTo(padding + chartWidth, padding + chartHeight);
    ctx.stroke();

    // 绘制Y轴刻度
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    for (let i = 0; i <= 5; i++) {
      const value = Math.round((maxValue / 5) * i);
      const y = padding + chartHeight - (chartHeight / 5) * i;
      
      ctx.fillText(value.toString(), padding - 10, y);
      
      // 绘制网格线
      if (i > 0) {
        ctx.strokeStyle = '#f3f4f6';
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();
      }
    }

    const barWidth = chartWidth / (data.length * 2 + 1);
    const groupWidth = barWidth * 2;

    // 绘制柱状图
    data.forEach((item, index) => {
      const x = padding + groupWidth * index + groupWidth / 2;
      
      // 学习时长柱子
      const hoursHeight = (item.studyHours / maxValue) * chartHeight;
      const hoursX = x - barWidth - 2;
      const hoursY = padding + chartHeight - hoursHeight;
      
      // 绘制学习时长柱子
      const hoursGradient = ctx.createLinearGradient(0, hoursY, 0, hoursY + hoursHeight);
      hoursGradient.addColorStop(0, '#8b5cf6');
      hoursGradient.addColorStop(1, '#a855f7');
      ctx.fillStyle = hoursGradient;
      ctx.fillRect(hoursX, hoursY, barWidth, hoursHeight);
      
      // 完成任务柱子
      const tasksHeight = (item.completedTasks / maxValue) * chartHeight;
      const tasksX = x + 2;
      const tasksY = padding + chartHeight - tasksHeight;
      
      // 绘制完成任务柱子
      const tasksGradient = ctx.createLinearGradient(0, tasksY, 0, tasksY + tasksHeight);
      tasksGradient.addColorStop(0, '#ec4899');
      tasksGradient.addColorStop(1, '#f472b6');
      ctx.fillStyle = tasksGradient;
      ctx.fillRect(tasksX, tasksY, barWidth, tasksHeight);

      // 绘制X轴标签
      ctx.fillStyle = '#374151';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(item.month, x, padding + chartHeight + 10);

      // 显示数值
      if (item.studyHours > 0) {
        ctx.fillStyle = '#8b5cf6';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(item.studyHours.toString(), hoursX + barWidth / 2, hoursY - 2);
      }
      
      if (item.completedTasks > 0) {
        ctx.fillStyle = '#ec4899';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(item.completedTasks.toString(), tasksX + barWidth / 2, tasksY - 2);
      }
    });

  }, [data]);

  return (
    <div className="relative w-full h-64">
      <canvas 
        ref={canvasRef}
        className="w-full h-full"
      />
      
      {/* 图例 */}
      <div className="mt-4 flex justify-center gap-6">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-purple-500 rounded mr-2"></div>
          <span className="text-sm text-gray-700">学习时长(h)</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-pink-500 rounded mr-2"></div>
          <span className="text-sm text-gray-700">完成任务数</span>
        </div>
      </div>
    </div>
  );
}