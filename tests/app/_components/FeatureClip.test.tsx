import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { FeatureClip } from '@/app/_components/landing/FeatureClip';

vi.mock('motion/react', () => ({ useInView: () => true }));

afterEach(() => {
  vi.restoreAllMocks();
});

test('keeps a demonstration paused when pausing interrupts pending playback', async () => {
  const user = userEvent.setup();
  const pending = Promise.withResolvers<void>();
  const play = vi
    .spyOn(HTMLMediaElement.prototype, 'play')
    .mockResolvedValue(undefined)
    .mockReturnValueOnce(pending.promise);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {
    pending.reject(new DOMException('Playback interrupted', 'AbortError'));
  });
  render(<FeatureClip slug="student-progress" label="Progreso" />);

  expect(play).toHaveBeenCalledTimes(1);
  await user.click(screen.getByRole('button', { name: 'Pausar demostración' }));

  expect(play).toHaveBeenCalledTimes(1);
  await user.click(screen.getByRole('button', { name: 'Reproducir demostración' }));
  expect(play).toHaveBeenCalledTimes(2);
});

test('offers manual playback when the browser blocks autoplay', async () => {
  const play = vi
    .spyOn(HTMLMediaElement.prototype, 'play')
    .mockRejectedValueOnce(new DOMException('Autoplay blocked', 'NotAllowedError'));
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  render(<FeatureClip slug="student-progress" label="Progreso" />);

  await screen.findByRole('button', { name: 'Reproducir demostración' });
  expect(play).toHaveBeenCalledTimes(1);
});
