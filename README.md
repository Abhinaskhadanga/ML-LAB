# ML Lab · Interactive machine learning with Python

[Open the workspace](https://ml-lab.abhinaskhadanga631.workers.dev/) · [Compare models](https://ml-lab.abhinaskhadanga631.workers.dev/#models) · [Inspect the regression code](dist/client/model-lab.js)

ML Lab lets learners change an experiment, see the prediction errors and run Python without installing a local environment. It includes 63 topics across ten learning paths, a Python console, interactive charts and a revision queue.

## A one-minute experiment

1. Open **Compare models**. Set noise to zero and the number of neighbors to three. Leave the option to raise the last training target off.
2. Choose **Straight line**. Inspect the predictions for five held-out points. Linear regression fits the underlying function exactly.
3. Switch to **Curved trend**. The same five test positions now favor K-nearest neighbors (KNN). Open **Trace one error** to see how a prediction contributes to the score.

| Data pattern | Training mean | Linear regression | KNN (k = 3) |
| --- | ---: | ---: | ---: |
| Straight line | 9.87 | **0.00** | 1.33 |
| Curved trend | 8.58 | 8.61 | **2.18** |

Each cell shows mean absolute error (MAE). Lower values mean smaller errors. On the curve, even the constant baseline slightly outperforms a fitted line. These small synthetic experiments illustrate how model choice depends on the data.

## How it works

- [Model comparison](dist/client/model-lab.js) uses JavaScript to fit three predictors on 15 points. The test inputs stay fixed at 3, 7, 11, 15 and 19.
- [Python worker](dist/client/python-worker.mjs) runs Python in the browser with Pyodide. The [build script](worker/build.mjs) joins the two SciPy wheel parts, checks their digest against the lockfile and prepares the server bundle.
- [Worker service](worker/service.mjs) handles hosted features. Keep the Gemini API key in the server environment. The local preview uses guest mode.

## Run locally

From a fresh clone, install Node.js 22 or newer and Python 3. Run these commands from the repository root.

```bash
node worker/build.mjs
node check-models.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory dist/client
```

Open [localhost:8000](http://127.0.0.1:8000). Use `python3` if needed. The model check runs the same calculation as the browser and verifies all six MAE values above.

## Hosting

Rebuild after changes to `dist/client` or `worker/service.mjs`. A static host can serve `dist/client` for guest practice. Sign-in and the Gemini tutor require the hosted integrations and the server-side `GEMINI_API_KEY` secret. The [original study workspace](https://abhinas-ml-lab.crispfrost2048.chatgpt.site) is another hosted entry point.

The automated check runs the build and the regression examples. It does not deploy the app or require a tutor account.
