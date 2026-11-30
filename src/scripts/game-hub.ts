import {api,gameId,gameToken} from './game-api';
async function start() {
  try {
    const game = await api('get');
    document.querySelector('[data-game-title]')!.textContent = game.script.title;
    const host = document.querySelector<HTMLAnchorElement>('[data-host-link]')!;
    host.href = `/host/${gameId}#${game.hostToken}`; host.target = '_blank'; host.rel = 'noopener';
    document.querySelector<HTMLAnchorElement>('[data-edit-link]')!.href = `/editor/${gameId}#${gameToken}`;
    document.querySelector<HTMLElement>('[data-links]')!.hidden = false;
  } catch (error) { document.querySelector('[data-error]')!.textContent = (error as Error).message; }
}
void start();
