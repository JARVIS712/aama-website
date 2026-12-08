import { getImage } from 'astro:assets';
import { companies } from '../data/companies';
import paperly from '../assets/photos/hero-paperly.jpg';
import news from '../assets/photos/hero-news.jpg';
import politics from '../assets/photos/hero-politics.jpg';
import aads from '../assets/photos/hero-aads.jpg';
import talks from '../assets/photos/hero-talks.jpg';

const src = { paperly, news, politics, aads, talks };

// Hero photos, in company order. Shared by the hero and the page head (to preload the first).
export async function heroUrls() {
  const imgs = await Promise.all(
    companies.map((c) => getImage({ src: src[c.id], width: 1600, format: 'webp', quality: 64 }))
  );
  return imgs.map((i) => i.src);
}
