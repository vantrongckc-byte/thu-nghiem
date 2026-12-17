// Video TikTok chạy ngay trên trang. Kéo tới mới tải, chạy không tiếng, kéo qua thì dừng để khỏi tốn mạng của khách.
for (const frame of document.querySelectorAll('[data-video]')) {
  const PLAYER = 'https://www.tiktok.com';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  let player;
  let state; // 1 là đang chạy, 2 là đang dừng
  let visible = false;
  let stopped = false; // dừng do kéo qua, khác với khách tự bấm dừng

  const tell = (type) => player.contentWindow.postMessage({ type, 'x-tiktok-player': true }, PLAYER);
  const follow = () => {
    if (!visible && state === 1) {
      stopped = true;
      tell('pause');
    } else if (visible && stopped) {
      stopped = false;
      tell('play');
    }
  };

  addEventListener('message', (event) => {
    if (event.origin !== PLAYER || event.source !== player?.contentWindow) return;
    // Có trình duyệt không tự chạy theo lời dặn trong đường dẫn, nên nhắc thêm khi trình phát sẵn sàng
    if (event.data?.type === 'onPlayerReady' && visible && !calm) tell('play');
    if (event.data?.type !== 'onStateChange') return;
    state = event.data.value;
    follow();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !player) {
      player = document.createElement('iframe');
      player.src = `${PLAYER}/player/v1/${frame.dataset.video}?${new URLSearchParams({
        autoplay: calm ? 0 : 1, muted: calm ? 0 : 1, loop: 1, rel: 0, music_info: 0, description: 0,
      })}`;
      player.title = frame.dataset.title;
      player.allow = 'autoplay; fullscreen; encrypted-media';
      frame.append(player);
    } else if (player) follow();
  }, { threshold: 0.3 }).observe(frame);
}
