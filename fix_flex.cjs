const fs = require('fs');

const files = [
  'components/activity/Activity.tsx',
  'components/Categories.tsx',
  'components/Tags.tsx',
  'components/Accounts.tsx',
  'components/Parcels.tsx',
  'components/Calculator.tsx',
  'components/HomeSettings.tsx',
  'components/Performance.tsx',
  'components/Charts.tsx',
  'components/Calendar.tsx',
  'components/Cards.tsx',
  'components/Home.tsx',
  'components/Menu.tsx',
  'components/Help.tsx',
  'components/Terms.tsx',
  'components/AboutApp.tsx',
  'components/AccountDetails.tsx',
  'components/goals/Goals.tsx',
  'components/goals/GoalDetails.tsx'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');

  // Remove flex flex-col from min-h-screen roots where it might be causing issues
  content = content.replace(/className="min-h-screen([^"]*)flex flex-col([^"]*)"/g, 'className="min-h-screen$1$2"');
  
  // Remove grow flex flex-col from containers
  content = content.replace(/className="container([^"]*)grow flex flex-col([^"]*)"/g, 'className="container$1$2"');
  content = content.replace(/className="container([^"]*)grow([^"]*)"/g, 'className="container$1$2"');

  // Remove grow from bg-white boxes
  content = content.replace(/className="bg-white([^"]*)grow([^"]*)"/g, 'className="bg-white$1$2"');

  // Clean up any double spaces left behind
  content = content.replace(/  +/g, ' ');

  fs.writeFileSync(file, content);
}

console.log("Fixes applied.");
