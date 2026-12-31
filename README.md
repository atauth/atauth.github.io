# AtAuth

AtAuth is a secure, and offline-capable auth manager for AtProto designed for efficient authorization process.

## Features

- **Offline Support**: Built with a custom Service Worker and Web Manifest, allowing the app to work seamlessly without an internet connection.
- **Persistent Storage**: Uses IndexedDB for local storage, ensuring your links are preserved across sessions without needing a backend.
- **Hash-Based Authorization**:
  - Detects `#atauth:` hashes in the URL.
  - Displays the primary authorization source in a dedicated UI block.
  - Automatically appends the full authorization hash to external links for integrated workflows.
- **PWA Ready**: Can be installed as a Progressive Web App.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (Radix UI / Base UI)
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Database**: IndexedDB (via `idb` library)
- **Deployment**: GitHub Actions (configured for GitHub Pages)

## Getting Started

### Prerequisites

- Node.js (v20 or higher recommended)
- npm

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Building for Production

To create a production-ready build in the `dist` folder:
```bash
npm run build
```

## Usage

- **Adding Links**: Paste a URL into the input field and click "Add". The app automatically handles protocol prepending and title extraction.
- **Authorization Source**: To see the authorization feature in action, append a hash like `#atauth:example.com:authdata` to the app URL.
- **Managing Links**: Hover over a link to see the external link and menu buttons. Use the three-dotted menu to delete items.

## License

Apache-2.0
