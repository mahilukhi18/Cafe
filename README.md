# Coffee House — Premium Cafe Website

A responsive cafe website built with semantic HTML, CSS, and vanilla JavaScript. It includes a filterable coffee menu, localStorage-backed cart, demo checkout confirmation, sample customer reviews, and a validated contact form.

## Run locally with VS Code Live Server

1. Open this project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Open `index.html`, then select **Go Live** in the status bar (or right-click the file and choose **Open with Live Server**).
4. The site opens in your browser. The cart is saved in that browser's local storage.

You can also open `index.html` directly in a modern browser; Live Server is recommended for a development workflow.

## Deploy

### GitHub Pages

1. Create a GitHub repository and add this project's files.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the `main` branch and `/ (root)`, then save.
4. Wait for the Pages build and visit the published URL shown in the Pages settings.

### Netlify

1. Sign in to Netlify and choose **Add new site → Import an existing project**, or drag the project folder into Netlify Drop.
2. For a Git-connected deployment, use the repository root as the base directory and leave the build command empty.
3. Set the publish directory to `.` and deploy.

## Customize before publishing

- Replace the sample address, opening hours, phone, and email in `index.html`.
- Edit product names, descriptions, categories, prices, and image URLs in `js/script.js`.
- Update the sample offer and testimonial copy to match the real cafe.
- Replace external Unsplash image URLs with licensed, optimized cafe photography if desired.
- The contact form is client-side demonstration only. Checkout only shows a demo confirmation: it does **not** submit an order or process payment. Connect a backend or ordering provider before accepting real orders or messages.

## Project structure

```text
coffee-cafe/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   └── icons/
└── README.md
```

The image and icon folders are ready for local assets; the current site uses Google Fonts and Unsplash-hosted image URLs, so those assets require an internet connection.
