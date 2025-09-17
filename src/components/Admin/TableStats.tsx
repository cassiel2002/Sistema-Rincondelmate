import React from 'react';
import { motion } from 'framer-motion';
import { Users, Unlock, Clock } from 'lucide-react';
import { useTables } from '../../hooks/useTables';

const TableStats = React.memo(() => {
  const { mesaStats } = useTables();

  const stats = [
    {
      title: 'Total de Mesas',
      value: mesaStats.total,
      icon: Users,
      color: 'text-slate-300',
      bgColor: 'bg-slate-700/50'
    },
    {
      title: 'Mesas Disponibles',
      value: mesaStats.disponibles,
      icon: Unlock,
      color: 'text-green-400',
      bgColor: 'bg-slate-700/50'
    },
    {
      title: 'Mesas Ocupadas',
      value: mesaStats.ocupadas,
      icon: Clock,
      color: 'text-red-400',
      bgColor: 'bg-slate-700/50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`${stat.bgColor} backdrop-blur-sm rounded-lg p-6 shadow-xl border border-slate-600/30`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300">{stat.title}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
            <stat.icon className={`w-8 h-8 ${stat.color}`} />
          </div>
        </motion.div>
      ))}
    </div>
  );
});

TableStats.displayName = 'TableStats';

export default TableStats; 