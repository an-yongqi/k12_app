'use client';

import { useEffect, useRef } from 'react';

interface SubjectAbility {
  subject: string;
  score: number;
  level: string;
}

interface RadarChartProps {
  data: SubjectAbility[];
}

export default function RadarChart({ data }: RadarChartProps) {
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

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const radius = Math.min(centerX, centerY) - 40;

    // 清除画布
    ctx.clearRect(0, 0, rect.width, rect.height);

    // 绘制背景网格
    const levels = 5;
    const angleStep = (Math.PI * 2) / data.length;

    // 绘制同心圆
    for (let level = 1; level <= levels; level++) {
      const levelRadius = (radius * level) / levels;
      ctx.beginPath();
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;

      for (let i = 0; i <= data.length; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * levelRadius;
        const y = centerY + Math.sin(angle) * levelRadius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }

    // 绘制轴线
    data.forEach((item, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.beginPath();
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      // 绘制标签
      ctx.fillStyle = '#374151';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const labelX = centerX + Math.cos(angle) * (radius + 25);
      const labelY = centerY + Math.sin(angle) * (radius + 25);
      ctx.fillText(item.subject, labelX, labelY);
    });

    // 绘制数据多边形
    ctx.beginPath();
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
    gradient.addColorStop(1, 'rgba(168, 85, 247, 0.1)');
    ctx.fillStyle = gradient;

    data.forEach((item, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const value = (item.score / 100) * radius;
      const x = centerX + Math.cos(angle) * value;
      const y = centerY + Math.sin(angle) * value;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    ctx.fill();

    // 绘制数据线条
    ctx.beginPath();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;

    data.forEach((item, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const value = (item.score / 100) * radius;
      const x = centerX + Math.cos(angle) * value;
      const y = centerY + Math.sin(angle) * value;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    ctx.stroke();

    // 绘制数据点
    data.forEach((item, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const value = (item.score / 100) * radius;
      const x = centerX + Math.cos(angle) * value;
      const y = centerY + Math.sin(angle) * value;

      ctx.beginPath();
      ctx.fillStyle = '#a855f7';
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();

      // 绘制分数
      ctx.fillStyle = '#374151';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.score.toString(), x, y - 15);
    });

  }, [data]);

  return (
    <div className="relative w-full h-80">
      <canvas 
        ref={canvasRef}
        className="w-full h-full"
        style={{ maxWidth: '400px', margin: '0 auto', display: 'block' }}
      />
      
      {/* 图例 */}
      <div className="mt-4 flex flex-wrap justify-center gap-4">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
            <span className="text-sm text-gray-700">{item.subject}: {item.score}分</span>
          </div>
        ))}
      </div>
    </div>
  );
}