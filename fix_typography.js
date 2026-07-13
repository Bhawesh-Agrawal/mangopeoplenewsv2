const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(dirPath);
  });
}

function processFile(filePath) {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Re-map text classes based on specs
  content = content.replace(/\btext-display-md\b/g, 'text-heading-lg');
  content = content.replace(/\btext-display-sm\b/g, 'text-heading-md');
  
  // Remove font-display as it's included in our text-display-xl etc.
  content = content.replace(/\bfont-display\b/g, ''); 
  
  // Hero line clamping rule
  if (filePath.includes('Hero.tsx') || filePath.includes('TopStories.tsx') || filePath.includes('CategoryTabs.tsx')) {
    content = content.replace(/text-display-xl(?! hero-headline)/g, 'text-display-xl hero-headline');
  }

  // Remove inline font sizes (like clamp or specific px that conflict with new scale)
  content = content.replace(/,\s*fontSize:\s*["'][^"']+["']/g, '');
  content = content.replace(/fontSize:\s*["'][^"']+["'],\s*/g, '');
  // sometimes it's the only prop: style={{ fontSize: "..." }}
  content = content.replace(/style=\{\{\s*fontSize:\s*["'][^"']+["']\s*\}\}/g, '');

  // Labels and Meta styling mapping
  content = content.replace(/\bcat-label\b/g, 'text-label');
  content = content.replace(/\bsection-label\b/g, 'text-label');
  content = content.replace(/\bmeta-text\b/g, 'text-meta');
  
  // Article prose replacement in article slug
  if (filePath.includes('article') && filePath.includes('slug')) {
    content = content.replace(/\barticle-body\b/g, 'text-body-lg');
  }

  // Clean up multiple spaces inside className strings caused by removing font-display
  content = content.replace(/className="([^"]+)"/g, (match, p1) => {
    return 'className="' + p1.replace(/\s+/g, ' ').trim() + '"';
  });
  content = content.replace(/className=\{`([^`]+)`\}/g, (match, p1) => {
    return 'className={`' + p1.replace(/\s+/g, ' ').trim() + '`}';
  });

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Updated', filePath);
  }
}

walk('./components', processFile);
walk('./app', processFile);
console.log("Done");
