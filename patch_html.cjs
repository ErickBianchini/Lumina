const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const cssToAdd = `
      html, body {
        background-color: #f3f4f6;
        min-height: 100%;
        overscroll-behavior-y: none;
      }
      html.dark, html.dark body {
        background-color: #111827;
      }
`;

html = html.replace('body { font-family: \'Inter\', sans-serif; }', 'body { font-family: \'Inter\', sans-serif; }' + cssToAdd);
fs.writeFileSync('index.html', html);
