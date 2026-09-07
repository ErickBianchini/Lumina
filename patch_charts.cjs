const fs = require('fs');
let content = fs.readFileSync('components/Charts.tsx', 'utf8');

const customTooltip = `
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-[#1e1e24] p-3 rounded-2xl shadow-xl border border-gray-100 dark:border-white/5 outline-none">
        {label && <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">{label}</p>}
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => {
            const val = entry.value !== undefined ? entry.value : entry.payload?.value;
            if (val === undefined || val === 0) return null;
            return (
              <div key={index} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {entry.name}: <span className="font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

const renderEmptyState = (message = "Nenhuma movimentação neste período") => (
  <div className="w-full h-full flex flex-col items-center justify-center text-text-secondary bg-gray-50/50 dark:bg-white/[0.02] rounded-2xl border border-dashed border-gray-200 dark:border-white/10 m-2">
    <Inbox className="w-8 h-8 mb-2 text-gray-400 opacity-50" />
    <span className="text-sm font-medium">{message}</span>
  </div>
);

`;

content = content.replace('const Charts: React.FC = () => {', customTooltip + 'const Charts: React.FC = () => {');

// Replace tooltips
content = content.replace(/<RechartsTooltip\s+cursor=\{false\}\s+contentStyle=\{\{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: '#fff', outline: 'none' \}\}\s+formatter=\{\(value: number\) => formatCurrency\(value\)\}\s+\/>/g, '<RechartsTooltip cursor={false} content={<CustomTooltip />} />');

content = content.replace(/<RechartsTooltip\s+cursor=\{false\}\s+contentStyle=\{\{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: '#fff', outline: 'none' \}\}\s+itemStyle=\{\{ color: '#14b8a6' \}\}\s+formatter=\{\(value: number\) => formatCurrency\(value\)\}\s+\/>/g, '<RechartsTooltip cursor={false} content={<CustomTooltip />} />');

// Replace empty states
content = content.replace(/<div className="w-full h-full flex items-center justify-center text-text-secondary">Sem dados no período<\/div>/g, '{renderEmptyState()}');

fs.writeFileSync('components/Charts.tsx', content);
