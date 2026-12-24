import { posts } from '../lib/posts';

export async function GET() {
  return Response.json(
    (await posts()).map(({ title, href, topic, displayDate, text }) => ({
      title,
      href,
      topic,
      displayDate,
      text,
    })),
  );
}
