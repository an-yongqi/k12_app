'use client';

import { useEffect, useRef } from 'react';

interface TimeSeriesData {
  date: string;
  questionsCount: number;
  accuracy: number;
}

interface LineChartProps {
  data: TimeSeriesData[];
  metric: 'questionsCount' | 'accuracy';
  color?: string;
  height?: number;
}

export default function LineChart({ 
  data, 
  metric, 
  color = '#3b82f6', 
  height = 200 
}: LineChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const padding = { top: 20, right: 20, bottom: 30, left: 40 };
    const width = canvas.width - padding.left - padding.right;
    const height = canvas.height - padding.top - padding.bottom;

    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 获取数据范围
    const values = data.map(d => d[metric]);
    const maxValue = Math.max(...values, 100);
    const minValue = 0;
    const valueRange = maxValue - minValue;

    // 绘制网格线
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;

    // 水平网格线
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(canvas.width - padding.right, y);
      ctx.stroke();

      // Y轴标签
      const value = Math.round(maxValue - (valueRange / 5) * i);
      ctx.save();
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#6b7280';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(value.toString(), padding.left - 5, y);
      ctx.restore();
    }

    // 计算点的位置
    const points = data.map((item, index) => {
      const x = padding.left + (width / (data.length - 1)) * index;
      const y = padding.top + height - ((item[metric] - minValue) / valueRange) * height;
      return { x, y, value: item[metric], date: item.date };
    });

    // 绘制折线
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    points.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.stroke();

    // 绘制数据点
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
      ctx.fill();

      // 显示具体数值（每隔几个点显示一次，避免重叠）
      if (index % Math.ceil(data.length / 6) === 0 || index === data.length - 1) {
        ctx.save();
        ctx.font = '9px sans-serif';
        ctx.fillStyle = '#1f2937';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(point.value.toString(), point.x, point.y - 5);
        ctx.restore();
      }

      // X轴日期标签（每隔几个显示一次）
      if (index % Math.ceil(data.length / 6) === 0 || index === data.length - 1) {
        ctx.save();
        ctx.font = '9px sans-serif';
        ctx.fillStyle = '#6b7280';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const dateStr = point.date.substring(5); // 只显示月-日
        ctx.fillText(dateStr, point.x, canvas.height - padding.bottom + 2);
        ctx.restore();
      }
    });

    // 绘制坐标轴
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    
    // Y轴
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, canvas.height - padding.bottom);
    ctx.stroke();

    // X轴
    ctx.beginPath();
    ctx.moveTo(padding.left, canvas.height - padding.bottom);
    ctx.lineTo(canvas.width - padding.right, canvas.height - padding.bottom);
    ctx.stroke();

  }, [data, metric, color, height]);

  const metricLabel = metric === 'questionsCount' ? '题目数量' : '正确率(%)';
  const metricColor = metric === 'questionsCount' ? '#10b981' : '#f59e0b';

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{metricLabel}</span>
        <div className="flex items-center space-x-1">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: metricColor }}
          ></div>
          <span className="text-xs text-gray-500">
            {data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d[metric], 0) / data.length) : 0}
            {metric === 'questionsCount' ? '题' : '%'}
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={400}
        height={height}
        className="w-full h-auto border border-gray-200 rounded"
      />
    </div>
  );
}