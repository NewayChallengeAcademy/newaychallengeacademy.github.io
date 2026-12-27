# Neway study upgrade

## Where to try it

- Open **Orbit Live** from the school homepage and ask “What are the parts of the lungs?” Open the illustration to enlarge the labels. You can also choose **Play stories → Grade 10 → Biology → Unit 5 → Topic 5.1 → Book AI**. This route includes the textbook reference. Choose **I still don’t understand** for the explanation video.
- Try the cell drawings from Grade 9 Biology Unit 3, a free-body diagram in Grade 9 Physics Unit 4, or the water cycle in Grade 8 General Science Unit 5. Language subjects keep the answer text-focused.
- Open **Notes** and unlock your own profile. Use the microphone to dictate a line, edit it, press **Insert text** and save. Stay in the same browser and on the same site address to reopen your notes.
- In **Book AI**, **Orbit** or **Notes**, choose **Take Photo** or **Upload Image**. Press **Crop** to keep a selected area, then read it again. Check the transcript for errors before use. The [photo and server guide](Photo-guide.md) describes the optional server features.
- Use **AI & voice** for the optional small model. Book lookup and printed-text recognition work without a model download or an API key.

## What stays local

The site includes printed English and numeral recognition. Separate, clearly written letters and digits can also be read by the small handwriting reader. Joined handwriting, complex equations and handwritten Amharic may need correction or an approved school vision service. The public site has no connected vision or live search server. Google links open only when selected. The endpoints `/api/vision-solve` and `/api/web-search` are intended for a school with its own server. Secrets belong on that server.

Dictation first checks for on-device browser speech. English, Amharic and Afaan Oromoo are selectable. Actual language support depends on the browser and operating system. The browser-managed option requires a separate choice for each phrase and may process audio online. The app does not retain recordings. You can always type. Use HTTPS for microphone and camera access.

The optional WebLLM connector uses [Gemma 2 2B, 4-bit](https://huggingface.co/mlc-ai/gemma-2-2b-it-q4f32_1-MLC) with a context cap of 4,096 tokens. It checks reported hardware and storage limits before starting the download. The weights are approximately 1.5 GB. Model graphics memory is estimated at 2.5 GB. A browser cannot enforce a strict 4–5 GB ceiling on total process and driver memory. Keep local AI off on memory-limited devices. Browser permissions and storage policies can prevent a model from loading.

## Source and illustration policy

The new local SVGs are original, labeled teaching drawings. A reference to a PDF is a link to the source page, not a standalone copy of the book figure. When a clear, accurate and complete textbook image is included it takes priority. The manager can supply a reviewed local image through the lesson's `diagram` property, for example `{"url":"images/lessons/book-example.webp","clear":true,"accurate":true,"detailed":true}`. Unreviewed raster files, low-resolution raster files, missing files, load failures and figures flagged as blurry or incomplete use an illustration where available. The site does not generate or scrape arbitrary images at runtime. Other topics retain the earlier visual library and textbook links.

The lungs lesson references Grade 10 Biology, PDF page 139, figure 5.21. The Grade 8 water cycle reference is figure 5.18, PDF page 147. Other references include Grade 9 Biology, PDF page 61, and Grade 9 Physics, PDF page 81. The pathway from the windpipe to the air sacs is also covered in Grade 8 General Science.

## School photographs

All original JPEGs are retained. The copies in `images/clear` use full-frame luminance correction, a mild unsharp mask and proportional Lanczos resampling. A smaller WebP serves ordinary screens. The 3,840-pixel long-edge copies serve high-density screens and the enlarged photo viewers. There is no generative fill, face processing, skin smoothing, cropping or reshaping. Enlarging photos cannot reconstruct detail lost before the site received them.

## Sponsor spaces

The two `data-sponsor-slot` values are `library-end` and `lab-directory`. They use normal page flow below the listings. The latter disappears when a simulation opens. No advertising network, cookies, click trackers or third-party ad scripts are included. The school can insert a static sponsor image or message inside these containers. Live ad networks require separate publisher setup and a review of site security and student privacy.

## Verification

| Area | Check and outcome |
|---|---|
| Design | Compared the prior release’s original stylesheets and font files. Compared 45 homepage elements on desktop and at 360 px. The stable layout and typography matched. |
| Photos | Preserved the source JPEGs and checked dimensions, original framing, full-frame alignment and edge contrast on all 10 outputs. Visual review found no changes to expressions or identity. Pixel values change with resizing and lighting. |
| Inputs | Browser test with a file input and a synthetic camera stream read the three-line sample and stopped the stream. Real hardware was not used. Simulated speech covered insertion, correction, language selection, denied permission, cancellation and fallback. |
| Notes | Saved, reopened and edited dictated text in both encrypted editors. Checked isolation between local profiles. |
| Diagrams | Verified the lung illustration in Book AI and Orbit, its PDF link and video follow-up. Rendered the five SVGs and validated their labels. |
| Placement | Both slots fit at 360 px and 1,120 px with zero collisions against content or controls. Checked that the hub slot disappears inside a lab. |
| Games | Checked 150 randomized birthday scenarios, retries, answer explanations, scoring and replay. The existing game audio and feedback code remains in place. |
| Optional services | Tested the two server contracts and local model startup, limits and cancellation using test doubles. A live model download, physical microphone and third-party vision service were not used. |

