// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const APPS_DIR = '/var/www/apps'; // root folder containing installations
const PORT = 8080;

const app = express();
const mountedSPAs = [];

/**
 * Mount all SPA deployments dynamically
 */
function mountDeployments() {
  if (!fs.existsSync(APPS_DIR)) {
    console.error(`❌ APPS_DIR does not exist: ${APPS_DIR}`);
    return;
  }

  fs.readdirSync(APPS_DIR).forEach(install => {
    const installPath = path.join(APPS_DIR, install);
    if (!fs.statSync(installPath).isDirectory()) return;

    fs.readdirSync(installPath).forEach(repo => {
      const repoPath = path.join(installPath, repo);
      if (!fs.statSync(repoPath).isDirectory()) return;

      fs.readdirSync(repoPath).forEach(deploy => {
        const distPath = path.join(repoPath, deploy, 'dist');
        if (!fs.existsSync(distPath)) return;

        const mountPath = `/${install}/${repo}/${deploy}`;
        mountedSPAs.push(mountPath);

        // 1️⃣ Serve static assets
        app.use(
          mountPath,
          express.static(distPath, {
            index: false,
            immutable: true, // safe if assets are hashed by Vite
            maxAge: '1y',    // long cache
          })
        );

        // 2️⃣ SPA fallback for nested routes
        app.use(mountPath, (req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });

        console.log(`✅ Mounted SPA at ${mountPath}`);
      });
    });
  });

  console.log('\n🌐 All mounted SPAs:');
  mountedSPAs.forEach(p => console.log(`  • ${p}`));
}

// Mount SPAs
mountDeployments();

// Health check endpoint
app.get('/health', (_, res) => res.send('OK'));

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 SPA Gateway running on http://localhost:${PORT}`);
});