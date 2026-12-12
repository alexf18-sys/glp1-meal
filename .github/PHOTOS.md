# Recipe photos

Each recipe card shows `photos/<key>.jpg` when one exists for its dish type, and a drawing otherwise.
The key is the cooking style plus protein (`bowl-salmon`), or for sides the main ingredient (`veg-broccoli`).
`photo-queue.json` lists every key, most-used first, with the prompt used to generate it and whether it is done.

## Adding photos (Canva connector)
1. `generate-image` with the queue prompt, aspect ratio LANDSCAPE_3_2. Canva accepts about 3 at a time; a
   refusal without a jobId, or `quota_exceeded`, means the credit allowance is used up: stop and try another day.
2. Poll `get-generate-image-job` until SUCCESS; note the media id.
3. To get a 600x400 file without spending credits: `read-design` the scratch design DAHdimv4kSA with
   `open_transaction`, `edit-design` an `add_page` (1920x1280), then `insert_fill` / `update_fill` the media at
   0,0,1920,1280 on that page. The response's thumbnail URL (export-download.canva.com) is the photo: download it,
   save as JPEG quality 80 to `photos/<key>.jpg`. Finish with `edit-design` finalize `cancel`.
4. Mark the key done in `photo-queue.json`, and add it to the `const PHOTOS=new Set([...])` list in
   `index.html` and `sean&alexa/index.html` (keep the list sorted). Commit and push.
