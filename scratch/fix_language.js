const fs = require('fs');
const path = require('path');

const directories = [
  'c:/hackathon dbms/frontend/src/pages',
  'c:/hackathon dbms/frontend/src/components'
];

const processFile = (filePath) => {
  const content = fs.readFileSync(filePath, 'utf8');
  const regex1 = /const t = texts\[user\?\.language\] \|\| texts\.English;/g;
  const regex2 = /const t = texts\[user\.language\] \|\| texts\.English;/g;
  const replacement = 'const t = { ...texts.English, ...(texts[user?.language] || {}) };';
  
  if (regex1.test(content) || regex2.test(content)) {
    const newContent = content.replace(regex1, replacement).replace(regex2, replacement);
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Updated ${filePath}`);
  }
};

const processDirectory = (dir) => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      processFile(fullPath);
    }
  }
};

directories.forEach(processDirectory);
console.log('Language fix completed.');
