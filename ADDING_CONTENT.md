# Adding photos and words

## Where things live

| What | Where |
| --- | --- |
| All words, trips, finale | `content/content.json` |
| Photo files you commit | `photos/` |
| Photos you upload on the site | `data/uploads/` (not in git) |
| Colors and fonts | `src/styles.css` |

Every spot that says `ADD ... HERE` is a placeholder. Replace it with your own words.

## Add photos on the site (easiest)

1. Sign in as the admin.
2. Drag a photo from your computer onto the dashed `ADD PHOTO HERE` card in a trip, or click it.
3. Drag photos left and right to reorder. Click a caption to edit it. Hover and click `×` to remove.
4. Wait for `Saved` under the strip.

Changes are kept on the server. Her view updates the next time she loads the page.
Use JPG, PNG, WebP or GIF up to 15MB. iPhone HEIC files must be exported to JPG first.

## Add photos from files (optional)

1. Copy the photo into `photos/`. Use a name with no spaces, like `paris-eiffel.jpg`.
2. In `content/content.json`, add it to that trip's `photos`:

   ```json
   "photos": [
     { "src": "/photos/paris-eiffel.jpg", "caption": "Our first night in Paris" }
   ]
   ```

Once you reorder or upload on the site, the saved order on the server wins over this list for that trip.

## Add or edit trips

Copy a block in `trips` in `content/content.json` and give it a new unique `id`. Each string in `text` is one paragraph. Trips show in the order listed. Text changes need a redeploy (or restart locally).

## The finale

Edit the `finale` block at the bottom of `content/content.json`: `title`, `date`, `text`, and the `stops` list. Stops are numbered for you.
