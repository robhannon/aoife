# Adding photos and words

Run the site: `npm install` once, then `npm run dev` and open the link it prints.

## Where things live

| What | Where |
| --- | --- |
| All words, trips, captions, finale | `src/content.js` |
| Photo files | `public/photos/` |
| Colors and fonts | `src/styles.css` |

Every spot that says `ADD ... HERE` is a placeholder. Replace it with your own words.

## Add photos (permanent)

1. Copy your photo into `public/photos/`, for example `public/photos/paris-eiffel.jpg`.
2. Open `src/content.js` and find the trip. Add a line to its `photos` list:

   ```js
   photos: [
     { src: '/photos/paris-eiffel.jpg', caption: 'Our first night in Paris' },
   ],
   ```

3. Save. The page reloads. The photo shows up in that trip's scroll strip.

Tips:
- The path always starts with `/photos/` and the file name must match exactly, including `.jpg` or `.png`.
- Photos show in the order you list them.
- Shrink big photos first (around 1600px wide is plenty). Phone photos can be 5MB+ each and will load slowly.
- HEIC files from an iPhone don't show in most browsers. Export them as JPG first.

## Drag and drop on the page

On the page you can:
- **Reorder**: drag a photo card onto another card.
- **Add a photo to try it out**: drag a photo from your computer onto the dashed `ADD PHOTO HERE` card, or click it.
- **Remove**: hover a card and click the `×`.

These changes are only for the current page view. They are lost on refresh. To keep a photo, add it to `public/photos/` and `src/content.js` as above. To keep a new order, reorder the lines in `src/content.js`.

## Add a new trip

Copy one block in the `trips` list in `src/content.js` and give it a new unique `id`:

```js
{
  id: 'trip-3',
  title: 'Your trip title',
  date: 'June 2024',
  text: ['First paragraph.', 'Second paragraph.'],
  photos: [],
},
```

Each string in `text` becomes one paragraph. Trips show in the order listed.

## The finale (upcoming road trip)

Edit the `finale` block at the bottom of `src/content.js`:

```js
export const finale = {
  title: 'Next Up: Pacific Coast Highway',
  date: 'Leaving July 4th',
  text: 'A few words about the trip.',
  stops: [
    { place: 'San Francisco', note: 'Golden Gate at sunrise' },
    { place: 'Big Sur', note: 'Camp one night' },
  ],
}
```

Add or remove entries in `stops`. They are numbered automatically.

## Build for hosting

`npm run build` makes a `dist/` folder of plain files. The sign-in for your girlfriend is not built yet. It needs a small server or host that checks a password before serving `dist/`. Do that when you pick where to host it.
