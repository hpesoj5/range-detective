import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import { hand } from '../data/hand';
import { redactHand } from '../../shared/hand';
export const api = new Hono();
api.get('/hand', (c) => {
  c.header('Cache-Control', 'private, no-store');
  if (!context.postId || context.postData?.handId !== hand.id) {
    return c.json(
      {
        error:
          'This post has no supported hand binding. Create a Range Detective post from the moderator menu.',
      },
      404
    );
  }
  if (hand.utcDate > new Date().toISOString().slice(0, 10))
    return c.json({ error: 'Hand not yet available' }, 404);
  const target = c.req.query('target') ?? 'sb';
  if (!hand.players.some((p) => p.id === target))
    return c.json({ error: 'Unknown participant' }, 400);
  return c.json(redactHand(hand, target));
});
