// Only on our public site. Keep local previews out of visitor counts.
if (['joystarlane.github.io', 'joystarlane.com', 'www.joystarlane.com'].includes(location.hostname)) {
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({token: 'c80d5a45e1254510b20f7cf4d7158f22', spa: false});
  document.head.append(beacon);
}
