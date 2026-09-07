const fs = require('fs');

const files = [
  'components/Categories.tsx',
  'components/Tags.tsx',
  'components/Accounts.tsx',
  'components/Parcels.tsx',
  'components/Calculator.tsx',
  'components/HomeSettings.tsx'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');

  // Remove flex-1 flex flex-col from containers
  content = content.replace(/className="container([^"]*)flex-1 flex flex-col([^"]*)"/g, 'className="container$1$2"');
  
  // Clean up any double spaces left behind
  content = content.replace(/  +/g, ' ');

  fs.writeFileSync(file, content);
}

console.log("Fixes applied.");
