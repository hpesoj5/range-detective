import { reddit } from '@devvit/web/server';
import { hand } from '../data/hand';
export const createPost = async () =>
  reddit.submitCustomPost({
    title: `Range Detective · ${hand.utcDate}`,
    postData: { handId: hand.id },
  });
