const fs = require('fs');
const path = require('path');

const uiDir = path.join(__dirname, 'components', 'ui');
const siteDir = path.join(__dirname, 'components', 'site');

if (fs.existsSync(uiDir)) {
  const files = fs.readdirSync(uiDir);
  for (const file of files) {
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      const filePath = path.join(uiDir, file);
      let content = fs.readFileSync(filePath, 'utf8');
      
      const needsClient = /(@radix-ui|react-hook-form|react-day-picker|embla-carousel|vaul|sonner|recharts|useState|useEffect|useRef|useContext|forwardRef|createContext)/.test(content);
      
      if (needsClient && !content.includes('"use client"')) {
        content = '"use client";\n\n' + content;
        fs.writeFileSync(filePath, content, 'utf8');
      }
    }
  }
}

if (fs.existsSync(siteDir)) {
  const files = fs.readdirSync(siteDir);
  for (const file of files) {
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      const filePath = path.join(siteDir, file);
      let content = fs.readFileSync(filePath, 'utf8');
      
      let modified = false;

      if (/(useState|useEffect|useContext|useAuth)/.test(content) && !content.includes('"use client"')) {
        content = '"use client";\n\n' + content;
        modified = true;
      }

      if (content.includes('@tanstack/react-router')) {
        content = content.replace(/import\s+\{\s*Link\s*\}\s+from\s+["']@tanstack\/react-router["'];/g, 'import Link from "next/link";');
        modified = true;
      }

      if (content.includes('to=')) {
        content = content.replace(/<Link([^>]+)to=/g, '<Link$1href=');
        modified = true;
      }

      if (content.includes('activeProps')) {
        content = content.replace(/activeProps=\{[^}]+\}/g, '');
        modified = true;
      }
      if (content.includes('activeOptions')) {
        content = content.replace(/activeOptions=\{[^}]+\}/g, '');
        modified = true;
      }
      
      if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
      }
    }
  }
}
