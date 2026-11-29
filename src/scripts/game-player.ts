import {api} from './game-api';
async function start() {
  try {
    const role = location.pathname.startsWith('/host/') ? 'host' : 'play';
    const {path} = await api(role);
    const frame = document.createElement('iframe');
    frame.src = path; frame.title = role === 'host' ? 'Tadam! host screen' : 'Tadam! participant screen';
    frame.allow = 'autoplay; fullscreen; microphone'; frame.allowFullscreen = true;
    frame.className = 'game-player-frame'; document.body.replaceChildren(frame);
  } catch (error) { document.querySelector('[data-error]')!.textContent = (error as Error).message; }
}
void start();
