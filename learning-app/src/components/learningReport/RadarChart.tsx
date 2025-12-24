'use client';

import { useEffect, useRef } from 'react';

interface SubjectMetric {
  subject: string;
  radarScore: number;
  accuracy: number;
}

interface RadarChartProps {
  data: SubjectMetric[];
  size?: number;
}

export default function RadarChart({ data, size = 300 }: RadarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 40;
    const angleStep = (Math.PI * 2) / data.length;

    // 清除画布
    ctx.clearRect(0, 0, size, size);

    // 绘制网格
    for (let level = 1; level <= 5; level++) {
      ctx.beginPath();
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;

      for (let i = 0; i <= data.length; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const x = centerX + Math.cos(angle) * (radius * level / 5);
        const y = centerY + Math.sin(angle) * (radius * level / 5);

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.stroke();
    }

    // 绘制轴线
    data.forEach((_, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.beginPath();
      ctx.strokeStyle = '#d1d5db';
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      // 绘制标签
      const labelX = centerX + Math.cos(angle) * (radius + 25);
      const labelY = centerY + Math.sin(angle) * (radius + 25);

      ctx.save();
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#374151';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data[index].subject, labelX, labelY);
      ctx.restore();
    });

    // 绘制数据区域
    ctx.beginPath();
    ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;

    data.forEach((item, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const distance = (item.radarScore / 100) * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 绘制数据点
    data.forEach((item, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const distance = (item.radarScore / 100) * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      ctx.beginPath();
      ctx.fillStyle = '#3b82f6';
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();

      // 绘制数值
      ctx.save();
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#1f2937';
      ctx.textAlign = 'center';
      ctx.fillText(`${item.radarScore}`, x, y - 8);
      ctx.restore();
    });

  }, [data, size]);

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="max-w-full h-auto"
      />
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        {data.map((item) => (
          <div key={item.subject} className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded"></div>
            <span className="text-gray-700">{item.subject}: {item.radarScore}分</span>
          </div>
        ))}
      </div>
    </div>
  );
}