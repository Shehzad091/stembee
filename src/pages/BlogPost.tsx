import { useParams, Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Tag } from "lucide-react";

const BlogPost = () => {
  const { slug } = useParams();

  // Blog Data
  const posts = [
    {
      slug: "why-kids-should-learn-coding-2024",
      title: "Why Kids Should Learn Coding in 2024",
      author: "STEMbee Team",
      date: "2024-01-15",
      readTime: "7 min read",
      tags: ["coding", "education"],
      image:
        "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=1200&h=600&fit=crop",
      content: `
        <p>Coding is no longer just a technical skill—it’s a <strong>core literacy</strong> for the digital age. 
        Kids learning coding can explore technology creatively, developing problem-solving skills and logical thinking 
        while having fun.</p>

        <h2>1. Why Start Young?</h2>
        <p>Starting coding at an early age helps children naturally build critical thinking and computational skills. 
        Young minds can absorb concepts quickly, making programming feel like a new language rather than a complex subject. 
        Early exposure encourages curiosity and a habit of experimentation, which is essential for lifelong learning.</p>

        <h2>2. Benefits of Coding</h2>
        <p>Coding provides children with multiple advantages:</p>
        <ul>
          <li><strong>Logical Thinking:</strong> Breaking down problems into steps improves analytical reasoning.</li>
          <li><strong>Creativity:</strong> Kids design games, animations, and apps, transforming ideas into reality.</li>
          <li><strong>Future Opportunities:</strong> Coding skills open doors in tech and other industries.</li>
          <li><strong>Confidence:</strong> Completing projects boosts self-belief and motivation.</li>
        </ul>

        <h2>3. Real-World Applications</h2>
        <p>From designing interactive websites to programming robots, coding allows children to solve real problems creatively. 
        Platforms like Scratch, Python, and robotics kits provide hands-on experience, encouraging innovation and exploration. 
        Kids can immediately see the impact of their ideas, which reinforces learning and retention.</p>

        <h2>4. Final Thoughts</h2>
        <p>Coding is more than just working with computers—it’s about empowering young minds to think critically, create, 
        and lead. By integrating coding into early education, we prepare children for a future where technology and creativity 
        go hand in hand. At STEMbee, we make learning enjoyable while building skills that last a lifetime.</p>
      `,
    },
    {
      slug: "parents-guide-supporting-young-coders",
      title: "The Parent's Guide to Supporting Young Coders",
      author: "STEMbee Team",
      date: "2024-01-10",
      readTime: "9 min read",
      tags: ["parenting", "education"],
      image:
        "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&h=600&fit=crop",
      content: `
        <p>Supporting a child's coding journey doesn't require a technical background. 
        Parents play a vital role in motivating, guiding, and celebrating their child's progress, which makes learning enjoyable and effective.</p>

        <h2>1. Why Your Role Matters</h2>
        <p>Kids thrive when they feel supported. Showing interest and encouragement increases engagement and persistence. 
        Even small gestures, like asking questions about their projects, make them feel valued and motivated to learn more.</p>

        <h2>2. Practical Tips</h2>
        <p>Parents can help with simple but effective actions:</p>
        <ol>
          <li><strong>Encourage Curiosity:</strong> Let your child explore coding without fear of mistakes.</li>
          <li><strong>Provide Resources:</strong> Tools like Scratch and Code.org offer beginner-friendly guidance.</li>
          <li><strong>Celebrate Achievements:</strong> Every small project milestone deserves recognition.</li>
          <li><strong>Learn Together:</strong> Engage in their coding activities to strengthen understanding and bonding.</li>
        </ol>

        <h2>3. Long-Term Impact</h2>
        <p>Parental support nurtures creativity, resilience, and problem-solving. What starts as a hobby can evolve into a skill with lifelong benefits, equipping children for future education and career paths.</p>
      `,
    },
    {
      slug: "coding-career-roadmap",
      title: "From Beginner to Pro: A Coding Career Roadmap",
      author: "STEMbee Team",
      date: "2024-01-01",
      readTime: "12 min read",
      tags: ["career", "coding"],
      image:
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&h=600&fit=crop",
      content: `
        <p>Transitioning from a beginner to a professional developer requires curiosity, persistence, and structured learning. 
        A clear roadmap helps learners progress confidently while developing practical skills along the way.</p>

        <h2>1. Learn the Basics</h2>
        <p>Start with beginner-friendly platforms like Scratch and Python. They simplify programming concepts, allowing learners to focus on logic, patterns, and problem-solving rather than syntax.</p>

        <h2>2. Build Small Projects</h2>
        <p>Apply your knowledge by creating apps, games, or websites. Project-based learning reinforces concepts, improves confidence, and makes coding enjoyable. Every project is a step toward mastery.</p>

        <h2>3. Data Structures & Algorithms</h2>
        <p>Once comfortable with basics, explore algorithms and data structures. These foundational concepts enhance efficiency, problem-solving skills, and preparation for advanced programming challenges.</p>

        <h2>4. Collaborate & Contribute</h2>
        <p>Join communities or open-source projects to learn from others. Collaboration hones teamwork, exposes learners to best practices, and accelerates growth in real-world scenarios.</p>

        <h2>5. Prepare for Careers</h2>
        <p>Build a portfolio, practice coding challenges, and gain experience through internships. A solid foundation ensures readiness for professional roles and lifelong learning in technology.</p>
      `,
    },
  ];

  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center text-center py-20">
          <h1 className="text-2xl font-semibold text-gray-600">
            Oops! Blog post not found 😕
          </h1>
        </div>
        <Footer />
      </div>
    );
  }

  // Related posts (exclude current one)
  const relatedPosts = posts.filter((p) => p.slug !== slug);

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-400 to-yellow-400 text-white py-14 text-center">
        <h1 className="text-3xl md:text-4xl font-bold leading-snug max-w-3xl mx-auto">
          {post.title}
        </h1>
        <p className="mt-3 text-sm opacity-90">
          By {post.author} • {post.date} • {post.readTime}
        </p>
      </div>

      {/* Featured Image */}
      <div className="flex justify-center -mt-8">
        <img
          src={post.image}
          alt={post.title}
          className="rounded-2xl shadow-lg max-w-4xl w-full object-cover"
        />
      </div>

      {/* Blog Content */}
      <div className="container mx-auto px-6 lg:px-40 py-12 flex-1 space-y-10">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {post.tags.map((tag, i) => (
            <span
              key={i}
              className="flex items-center text-sm bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-medium"
            >
              <Tag className="w-4 h-4 mr-1" /> {tag}
            </span>
          ))}
        </div>

        {/* Article Content */}
        <div
          className="blog-content text-lg leading-relaxed text-gray-800 space-y-8"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </div>

      {/* Related Articles */}
      <div className="bg-gray-50 py-12">
        <div className="container mx-auto px-6 lg:px-20">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">
            You May Also Like
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {relatedPosts.map((related) => (
              <div
                key={related.slug}
                className="bg-white rounded-xl shadow hover:shadow-xl transition overflow-hidden"
              >
                <img
                  src={related.image}
                  alt={related.title}
                  className="h-40 w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {related.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {related.content.replace(/<[^>]+>/g, "").substring(0, 100)}...
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    By {related.author} • {related.readTime}
                  </p>
                  <Link
                    to={`/blog/${related.slug}`}
                    className="text-orange-600 font-medium hover:underline"
                  >
                    Read More →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BlogPost;
