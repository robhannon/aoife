# Adding photos and words

## Where things live

| What | Where |
| --- | --- |
| All words, trips, finale | `content/content.json` |
| Photo files you commit | `photos/` |
| Photos you upload on the site | `data/uploads/` (not in git, needs a volume when deployed) |
| Colors and fonts | `src/styles.css` |

Every spot that says `ADD ... HERE` is a placeholder. Replace it with your own words.

## The scrolling text screens

The page opens on a full-screen `Merry Christmas!`. As you scroll, each next screen fades in. They live in `screens` in `content/content.json`:

```json
"screens": [
  { "heading": "Merry Christmas!" },
  { "text": "Your words here" },
  { "heading": "A heading", "text": ["First paragraph.", "Second paragraph."] },
  { "image": "/photos/tree.jpg", "alt": "Us at the tree farm", "text": "Optional words under the photo" }
]
```

Add as many screens as you want. `heading`, `text` (one string or a list) and `image` are all optional. A screen with only `text` gets a small ornament. Photos for `image` go in `photos/`, same as below.

## Add photos from files (no volume needed)

This is the way to go when deployed without a persistent volume. The photos are built into the app, so they are always there.

1. Copy the photo into `photos/`. Use a name with no spaces, like `paris-eiffel.jpg`.
2. In `content/content.json`, add it to that trip's `photos`. The order here is the order on the page:

   ```json
   "photos": [
     { "src": "/photos/paris-eiffel.jpg", "caption": "Our first night in Paris" },
     { "src": "/photos/paris-cafe.jpg", "caption": "Coffee, again" }
   ]
   ```

3. Commit, push, and merge the PR. A redeploy picks them up. Locally, restart `npm start` (or use `npm run dev`).

Tips:
- Use JPG, PNG, WebP or GIF. iPhone HEIC files must be exported to JPG first.
- Shrink big photos first (about 1600px wide is plenty). They are stored in git, so huge files make the repo slow.
- Only commit photos you are happy to keep in the repo's history.

## Add photos on the site (needs a volume when deployed)

Locally this works with no setup. When deployed, uploads and reordering are only kept if `DATA_DIR` is on a persistent volume. Without one, they disappear on the next redeploy.

1. Sign in as the admin.
2. Drag a photo onto the dashed `ADD PHOTO HERE` card in a trip, or click it.
3. Drag photos left and right to reorder. Click a caption to edit it. Hover and click `×` to remove.
4. Wait for `Saved` under the strip.

Once you save a change to a trip on the site, the server's saved list for that trip wins over the list in `content.json`. If you are deploying without a volume, don't edit on the deployed site. Edit the files instead.

## Add or edit trips

Copy a block in `trips` in `content/content.json` and give it a new unique `id`. Each string in `text` is one paragraph. Trips show in the order listed. Text changes need a redeploy (or restart locally).

## The finale

Edit the `finale` block at the bottom of `content/content.json`: `title`, `date`, `text`, and the `stops` list. Stops are numbered for you.
