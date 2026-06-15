const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        
        if (isDirectory) {
            // Exclude directories
            if (!['node_modules', 'target', '.git', 'dist', 'build', '.gemini', '.idea', '.vscode'].includes(f)) {
                walkDir(dirPath, callback);
            }
        } else {
            callback(path.join(dir, f));
        }
    });
}

const rootDir = process.cwd();
const files = [];

walkDir(rootDir, function(filePath) {
    const stats = fs.statSync(filePath);
    const relPath = path.relative(rootDir, filePath);
    files.push(`${relPath} (${stats.size} bytes)`);
});

fs.writeFileSync('C:\\Users\\krish\\.gemini\\antigravity\\brain\\dca0be00-0ae8-4191-93d0-9d98d698872c\\scratch\\file_inventory.txt', files.join('\n'));
console.log(`Inventory saved. Total files: ${files.length}`);
