const fs = require('fs');
const file = 'components/activity/ActivityHeader.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add imports for icons
content = content.replace(
  "import { ChevronDown, Activity as ActivityIcon, ListFilter, Check } from 'lucide-react';",
  "import { ChevronDown, Activity as ActivityIcon, ListFilter, Check, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';"
);

// 2. Add useRef and useEffect
content = content.replace(
  "import React, { useState } from 'react';",
  "import React, { useState, useRef, useEffect } from 'react';"
);

// 3. Add getCategoryColor
content = content.replace(
  "import { useCategoryContext } from '../../context/CategoryContext';",
  "import { useCategoryContext } from '../../context/CategoryContext';\nimport { getCategoryColor } from '../../utils/transactionUtils';"
);

// 4. Add extractColor helper
const extractColorHelper = `
  const extractColor = (twClasses: string) => {
    const match = twClasses.match(/text-([a-z]+)-600/);
    if (match) return \`bg-\${match[1]}-500\`;
    return 'bg-gray-500';
  };
`;

content = content.replace(
  "const [showCategoryFilters, setShowCategoryFilters] = useState(false);",
  "const [showCategoryFilters, setShowCategoryFilters] = useState(false);\n  const headerRef = useRef<HTMLDivElement>(null);\n" + 
  "  useEffect(() => {\n" +
  "    const handleClickOutside = (event: MouseEvent) => {\n" +
  "      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {\n" +
  "        setShowGeneralFilters(false);\n" +
  "        setShowCategoryFilters(false);\n" +
  "      }\n" +
  "    };\n" +
  "    document.addEventListener('mousedown', handleClickOutside);\n" +
  "    return () => document.removeEventListener('mousedown', handleClickOutside);\n" +
  "  }, []);\n" +
  extractColorHelper + "\n" +
  "  const getGeneralFilterIcon = (filter: string) => {\n" +
  "    switch (filter) {\n" +
  "      case 'Atividade': return <ActivityIcon size={16} className=\"text-primary\" />;\n" +
  "      case 'Receitas': return <TrendingUp size={16} className=\"text-green-500\" />;\n" +
  "      case 'Despesas': return <TrendingDown size={16} className=\"text-red-500\" />;\n" +
  "      case 'Transferências': return <ArrowRightLeft size={16} className=\"text-blue-500\" />;\n" +
  "      default: return null;\n" +
  "    }\n" +
  "  };\n"
);

// 5. Apply headerRef
content = content.replace(
  "<div className=\"flex justify-between items-center px-2 relative z-40\">",
  "<div ref={headerRef} className=\"flex justify-between items-center px-2 relative z-40\">"
);

// 6. Update general filters map
content = content.replace(
  "{filter}\n                    {currentFilter === filter && <Check size={16} />}",
  "<div className=\"flex items-center gap-3\">\n                      {getGeneralFilterIcon(filter)}\n                      <span>{filter}</span>\n                    </div>\n                    {currentFilter === filter && <Check size={16} />}"
);

// 7. Update category filters color dot
content = content.replace(
  /className="w-2 h-2 rounded-full shrink-0"[\s\S]*?style=\{\{ backgroundColor: cat.color \|\| '#9ca3af' \}\}/,
  "className={`w-3 h-3 rounded-full shrink-0 ${!cat.color ? extractColor(getCategoryColor(cat.name)) : ''}`}\n                                     style={cat.color ? { backgroundColor: cat.color } : {}}"
);

fs.writeFileSync(file, content);
console.log('Patched ActivityHeader.tsx');
