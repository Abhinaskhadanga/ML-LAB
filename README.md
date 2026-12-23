# ML-LAB
Machine learning platform

## Try ML Lab

Open the [live study workspace](https://abhinas-ml-lab.crispfrost2048.chatgpt.site) for lessons, Python practice, interactive charts, and the Gemini tutor.

## Run locally

Install Node.js and Python 3. From the repository root, run these commands and open [localhost:8000](http://127.0.0.1:8000).

```powershell
node worker/build.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory dist/client
```

Use `python3` if that is the name of your Python command. The build joins the two bundled SciPy files in `runtime-parts` and verifies the result against the Pyodide lockfile. No package download is needed.

The local preview opens in guest mode and includes the bundled Python runtime. Account sign-in uses ChatGPT Sites. The Gemini tutor uses the Worker and its server-side `GEMINI_API_KEY` secret.

## Build for hosting

Run `node worker/build.mjs` after cloning and whenever you edit `dist/client` or `worker/service.mjs`. This restores the complete Python runtime and regenerates `dist/server/index.js`. A static host can serve `dist/client` for guest practice. The hosted sign-in and Gemini features require the server integration described above.
