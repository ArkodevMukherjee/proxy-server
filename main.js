const express = require('express');
const fs = require('fs');
const path = require('path');

const APPS_DIR = '/var/www/apps'; 
const PORT = 8080;
const app = express();

function mountDeployments() {
  if (!fs.existsSync(APPS_DIR)) return console.log("❌ APPS_DIR missing");

  fs.readdirSync(APPS_DIR).forEach(install => {
    const installPath = path.join(APPS_DIR, install);
    if (!fs.statSync(installPath).isDirectory()) return;

    fs.readdirSync(installPath).forEach(repo => {
      const repoPath = path.join(installPath, repo);
      if (!fs.statSync(repoPath).isDirectory()) return;

      fs.readdirSync(repoPath).forEach(deploy => {
        // Files are located directly in the deployment-id folder
        const distPath = path.join(repoPath, deploy);
        if (!fs.existsSync(path.join(distPath, 'index.html'))) return;

        const mountPath = `/${install}/${repo}/${deploy}`;

        // 1. Static Files
        app.use(mountPath, express.static(distPath));

        // 2. SPA Fallback (Routing)
        app.use(mountPath, (req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });

        console.log(`✅ Mounted SPA at ${mountPath}`);
      });
    });
  });
}

mountDeployments();
app.listen(PORT, () => console.log(`🚀 Gateway running on http://localhost:${PORT}`));
