// Use device signals so resizing a desktop window never reveals the app links.
export async function isMobileOrTablet(device) {
  const hints = device.userAgentData;
  if (hints?.getHighEntropyValues) {
    try {
      const { formFactors } = await hints.getHighEntropyValues(['formFactors']);
      if (formFactors?.length) {
        return formFactors.some(kind => kind === 'Mobile' || kind === 'Tablet');
      }
    } catch {
      // Browsers may withhold form factors. Use the available platform signals.
    }
  }

  const agent = device.userAgent || '';
  if (/Android TV|GoogleTV|Smart[- ]?TV|HbbTV|Fire TV|\bAFT\w*|CrKey|Oculus|PlayStation|Xbox/i.test(agent)) return false;
  if (hints?.mobile || /iPhone|iPad|iPod|Android|Windows Phone|IEMobile|\bMobi(?:le)?\b|\bTablet\b|Kindle|Silk\//i.test(agent)) return true;
  if (hints?.platform === 'Android' || hints?.platform === 'iOS') return true;

  // iPadOS can present a desktop Macintosh user agent even in landscape.
  return (device.platform === 'MacIntel' || /Macintosh/.test(agent)) && device.maxTouchPoints > 1;
}
