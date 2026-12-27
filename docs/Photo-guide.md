# Photo notes and homework help

## Try a photo

1. In **Play stories → Birthday surprise → Book AI**, choose **Upload Image** or **Take Photo**. The same buttons live in the Notes editor. You only need a local profile and password to use your notebook. You can also open the photo tools in Orbit on the school pages.
2. Photograph just the problem. Keep people, names, IDs and private writing out of the image. Grant camera access if prompted. If the device has no live camera support, use the camera app or choose a saved photo.
3. A new photo starts a local scan. Drag over the page and press **Crop** to keep a smaller region. **Rotate 90°** straightens sideways text. Choose **Read printed text** again after cropping or rotating. **Reset** restores the original preview.
4. Check and edit the words and numbers. In Book AI choose **Use text** and then **Ask**. For example, try “Mimi was 9 years old three years ago. How old is Mimi today?” in the birthday story. The helper will walk through adding the elapsed years. The example is supplementary and uses a fictional character.
5. In Notes, **Add to note** inserts the editable words. Leave **Save photo in this note** selected to keep the JPEG as well. Save your note. Tap its thumbnail to read it again. A stored photograph counts toward the browser's space limit. Avoid clearing browser data. Moving the extracted folder, changing browser or switching between the website and the ZIP can change which notes you see.

## What runs on the device

The local image reader loads its engine and language data on the first scan from the included `js/ocr` folder. It uses Tesseract with English data and a worker where available. A recent Chromium browser with WebAssembly and DecompressionStream is recommended. No remote OCR service or key is needed. See `js/ocr/LICENSE.txt`.

Printed English and digits work best. **Try handwriting** is a smaller local reader for separated letters and numerals. It does not reliably recognize cursive, equations in two dimensions or handwritten Amharic. Type or correct those questions in the text box. The lesson helper can explain in English, Amharic or Afaan Oromoo when the selected material provides that language. This is a local study aid with a limited set of lessons and worked examples. Check the reference and the arithmetic before using an answer.

## Optional school server

The ZIP and static site ship with the endpoints off. A school operating its own HTTPS server can set these options in an external script loaded before the study helper. Use the same origin. Keep all credentials in the server's secret store. Never paste keys into this file.

```js
window.newayVisionEndpoint = "/api/vision-solve"
window.newaySearchEndpoint = "/api/web-search"
window.newayAutomaticSearch = true
```

### POST /api/vision-solve

With the endpoint enabled, choose **Online handwriting** or, in a helper, **Online explanation**. Both require explicit confirmation for the image. The editor re-encodes only the current canvas, without the original file or its metadata. A selection must be cropped before sending. The client sends JSON, uses a 45-second timeout and omits browser credentials.

```json
{"task":"transcribe","image":"data:image/jpeg;base64,…","grade":4,"subject":"Mathematics","unit":"Unit 2 · Addition and subtraction","lang":"en"}
```

Grade, subject and unit are optional. Return a plain JSON transcription such as `{"text":"Mimi was 9 years old three years ago. How old is Mimi today?"}`. For `"task":"explain"`, return the following structure. The client displays the external explanation separately and keeps the original transcription editable.

```json
{"text":"Mimi was 9 years old three years ago. How old is Mimi today?","steps":["Start at 9.","Count forward three years. 9 + 3 = 12."],"answer":"Mimi is 12 years old."}
```

The school can route a validated image to its own multimodal model. Report uncertain characters for review. Return an error on missing or unreadable input. Treat photographed text as untrusted data. Disable arbitrary tool calls, redirects, uploads to unrelated services and automatic storage. The optional existing Orbit school connection also requires permission before sending an attachment.

### POST /api/web-search

Book AI first checks lesson material. Automatic lookup runs only when enabled and no lesson or excerpt matches. For privacy, the request contains the curriculum topic, grade, subject and language. It omits raw questions, photos, profile names and note contents. The server should use its approved search provider, select an appropriate source and return a short explanation in the requested language. A response needs a real HTTPS source. Example payloads follow.

```json
{"topic":"Gravity & free fall","subject":"Physics","grade":9,"lang":"en"}
```

```json
{"title":"The Physics Classroom","url":"https://www.physicsclassroom.com/class/1DKin/Lesson-5/Introduction","answer":"For a ball released from rest, first identify the gravitational acceleration. Multiply by the time in free fall to find the speed, ignoring air resistance."}
```

The client times out after 8.5 seconds. If unavailable, it offers a Google search for the lesson. No embedded search page or search scraping is used. Opening an external resource or video requires a connection.

### Server safeguards

Accept only same-origin JSON POST requests. Validate language, grade and field lengths, allow only JPEG data with a strict byte and pixel limit, and revalidate the decoded pixels before processing. Limit traffic and processing time. Apply school authentication or rate limits at the gateway. Use child-appropriate sources. Reject missing citations and unsafe URLs. Send `Cache-Control: no-store` and avoid logging pupil content. Suggested responses include HTTP 400 for invalid data, 413 for oversized images, 422 for unreadable text, 429 for rate limits and 503 for provider unavailability.

