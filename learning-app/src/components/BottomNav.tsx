'use client';

import { HomeIcon, AcademicCapIcon, SparklesIcon, ChartBarIcon, UserIcon } from '@heroicons/react/24/solid';
import { usePathname, useRouter } from 'next/navigation';

const tabs = [
  { name: '首页', icon: HomeIcon, href: '/' },
  { name: '学习', icon: AcademicCapIcon, href: '/study' },
  { name: 'AI', icon: SparklesIcon, href: '/ai' },
  { name: '成长', icon: ChartBarIcon, href: '/growth' },
  { name: '我的', icon: UserIcon, href: '/profile' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="max-w-[428px] mx-auto">
        <div className="flex justify-around items-center h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            
            return (
              <button
                key={tab.name}
                onClick={() => router.push(tab.href)}
                className={`flex flex-col items-center justify-center px-3 py-1 transition-colors duration-200 ${
                  isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className={`w-6 h-6 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-blue-600 font-medium' : 'text-gray-500'}`}>
                  {tab.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}