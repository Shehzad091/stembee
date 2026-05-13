
# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/ed6451b1-dbf9-4e6f-b237-04159f3dbf84

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/ed6451b1-dbf9-4e6f-b237-04159f3dbf84) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Demo Video Upload Instructions

To add demo videos to course pages and enhance the learning experience, follow these steps:

### 1. Video File Preparation
- **Format**: Use MP4 format for best compatibility
- **Resolution**: Minimum 720p (1280x720), recommended 1080p (1920x1080)
- **Duration**: Keep videos between 2-5 minutes for optimal engagement
- **File Size**: Compress videos to under 50MB for faster loading
- **Naming Convention**: Use descriptive names like `course-name-demo.mp4`

### 2. Upload Options

#### Option A: Public Directory (Simple)
1. Create a `videos` folder in the `public` directory
2. Upload your video files to `public/videos/`
3. Reference videos in components using `/videos/your-video.mp4`
4. Example usage in React:
```jsx
<video controls className="w-full rounded-lg">
  <source src="/videos/beginner-bee-demo.mp4" type="video/mp4" />
  Your browser does not support the video tag.
</video>
```

#### Option B: External Hosting (Recommended)
1. **YouTube/Vimeo**: Upload to video platforms and embed
2. **Cloudinary**: Use for optimized video streaming
3. **AWS S3/CloudFront**: For enterprise-level video hosting

### 3. Embedding Videos in Course Pages

For each course landing page, locate the "Watch Demo" button and add the video implementation:

```jsx
// Example for BeginnerBee.tsx
const [showVideo, setShowVideo] = useState(false);

// In the JSX:
<Button 
  variant="outline" 
  onClick={() => setShowVideo(true)}
  className="border-green-300 text-green-600 px-8 py-4 text-lg rounded-full hover:bg-green-50"
>
  <Play className="w-5 h-5 mr-2" />
  Watch Demo
</Button>

{showVideo && (
  <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
    <div className="bg-white p-4 rounded-lg max-w-4xl w-full mx-4">
      <video controls autoPlay className="w-full rounded">
        <source src="/videos/beginner-bee-demo.mp4" type="video/mp4" />
      </video>
      <button 
        onClick={() => setShowVideo(false)}
        className="mt-4 px-4 py-2 bg-gray-500 text-white rounded"
      >
        Close
      </button>
    </div>
  </div>
)}
```

### 4. Video Content Guidelines

#### Course Demo Videos Should Include:
- **Introduction** (15-30 seconds): Brief overview of the course
- **Curriculum Preview** (1-2 minutes): Show key learning modules
- **Student Projects** (1-2 minutes): Display completed student work
- **Instructor Introduction** (30 seconds): Meet the teaching team
- **Call to Action** (15 seconds): Encourage trial signup

#### Technical Requirements:
- **Audio**: Clear narration with background music (optional)
- **Captions**: Include subtitles for accessibility
- **Branding**: Use consistent visual branding with The Stem Bee colors
- **Transitions**: Smooth transitions between sections

### 5. Performance Optimization

```jsx
// Lazy loading for better performance
const VideoComponent = lazy(() => import('./components/VideoPlayer'));

// Preload attribute for faster playback
<video preload="metadata" controls>
  <source src="/videos/demo.mp4" type="video/mp4" />
</video>
```

### 6. Testing Checklist

Before deploying videos:
- [ ] Test on different devices (mobile, tablet, desktop)
- [ ] Verify loading speed on slow connections
- [ ] Check audio levels and clarity
- [ ] Ensure video controls work properly
- [ ] Test accessibility features (captions, keyboard navigation)
- [ ] Validate across different browsers

### 7. SEO and Analytics

Add schema markup for video content:
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "Course Demo - Beginner Bee Program",
  "description": "Introduction to our Beginner Bee coding course",
  "uploadDate": "2024-01-01",
  "duration": "PT3M45S"
}
</script>
```

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/ed6451b1-dbf9-4e6f-b237-04159f3dbf84) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
