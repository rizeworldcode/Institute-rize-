import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ZipArchive } from 'archiver';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const distDir = path.resolve(projectRoot, 'dist');
const zipFile = path.resolve(projectRoot, 'dist.zip');
const updateZipFile = path.resolve(projectRoot, 'dist-update.zip');

if (!fs.existsSync(distDir)) {
  console.error('[Zip] Error: dist directory does not exist. Run build first.');
  process.exit(1);
}

function buildArchive(targetZip, label, configureArchive) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(targetZip)) {
      try {
        fs.unlinkSync(targetZip);
      } catch (e) {}
    }

    const output = fs.createWriteStream(targetZip);
    const archive = new ZipArchive({ zlib: { level: 9 } });

    output.on('close', () => {
      const sizeMB = (archive.pointer() / (1024 * 1024)).toFixed(2);
      console.log(`[Zip] ${label}: ${targetZip} (${sizeMB} MB)`);
      resolve();
    });
    archive.on('warning', (err) => {
      if (err.code === 'ENOENT') console.warn('[Zip] Warning:', err);
      else reject(err);
    });
    archive.on('error', reject);

    archive.pipe(output);
    configureArchive(archive);
    archive.finalize();
  });
}

console.log('[Zip] Creating Hostinger packages (full dist.zip + lightweight dist-update.zip)...');

Promise.all([
  buildArchive(updateZipFile, 'LIGHTWEIGHT UPDATE PACKAGE (Code + Assets + Sitemap)', (archive) => {
    const assetsDir = path.join(distDir, 'assets');
    if (fs.existsSync(assetsDir)) {
      archive.directory(assetsDir, 'assets');
    }
    const locationDir = path.join(distDir, 'location');
    if (fs.existsSync(locationDir)) {
      archive.directory(locationDir, 'location');
    }
    const logoDir = path.join(distDir, 'logo');
    if (fs.existsSync(logoDir)) {
      archive.directory(logoDir, 'logo');
    }
    archive.glob('*.{html,php,xml,txt,ico,png,webmanifest}', { cwd: distDir, dot: true, nodir: true });
    if (fs.existsSync(path.join(distDir, '.htaccess'))) {
      archive.file(path.join(distDir, '.htaccess'), { name: '.htaccess' });
    }
  }),
  buildArchive(zipFile, 'FULL PACKAGE', (archive) => {
    archive.glob('**/*', { cwd: distDir, dot: true });
  }),
]).then(() => {
  console.log('\n====================================================');
  console.log('[Zip] SUCCESS: dist-update.zip & dist.zip ready!');
  console.log('HOSTINGER DEPLOYMENT STEPS:');
  console.log('1. Open Hostinger hPanel -> File Manager -> public_html.');
  console.log('2. Upload "dist-update.zip" (~300 KB, fast!) or full "dist.zip".');
  console.log('3. Right click -> Click "Extract" -> Done!');
  console.log('====================================================\n');
}).catch((err) => {
  console.error('[Zip] Failed:', err);
  process.exit(1);
});
