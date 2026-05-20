import { chromium } from 'playwright';
import path from 'path';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2
  });
  
  const destDir = '/Users/deepashjain/.gemini/antigravity/brain/5fe855e3-f4b3-4cba-82d6-d0cfdd8c64eb';
  
  await page.goto('http://localhost:8080'); 
  await page.waitForTimeout(3000); 

  const flows = ['splash', 'onboarding', 'auth', 'questionnaire'];
  for (const flow of flows) {
    console.log(`Screenshotting flow: ${flow}`);
    await page.evaluate((f) => window.__setFlow(f), flow);
    // wait for DOM to update
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(destDir, `flow_${flow}.png`) });
  }

  // Inject user to local storage
  await page.evaluate(() => {
    localStorage.setItem('sakhi_app_data', JSON.stringify({
      user: { name: 'Test User', email: 'test@example.com', joinDate: '2026-03-11' },
      healthProfile: { hasPCOS: 'yes', cycleRegularity: 'regular', weight: 65, height: 160 },
      settings: { darkMode: false, notifications: true, language: 'en', researchConsent: true, motivationalNudges: true, wellnessReminders: { morning: true, afternoon: true, evening: true } }
    }));
  });
  
  await page.reload();
  await page.waitForTimeout(2000);

  await page.evaluate(() => window.__setFlow('app'));
  await page.waitForTimeout(2000); // Give bottom nav time to mount

  const screens = ['home', 'assessment', 'tracker', 'weight', 'ai', 'plans', 'reports', 'medications', 'subscription', 'profile', 'doctors', 'community', 'lifestyle', 'progress'];
  
  for (const screen of screens) {
    console.log(`Screenshotting screen: ${screen}`);
    await page.evaluate((s) => window.__navigate(s), screen);
    await page.waitForTimeout(1500); // wait for animations
    await page.screenshot({ path: path.join(destDir, `screen_${screen}.png`) });
  }

  await browser.close();
  console.log("All screenshots captured");
})().catch(err => {
  console.error(err);
  process.exit(1);
});
