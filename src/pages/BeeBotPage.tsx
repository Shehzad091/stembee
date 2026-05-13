
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import BeeBot from '@/components/BeeBot';

const BeeBotPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <div className="text-6xl animate-bounce mb-4">🐝</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Meet BeeBot</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your friendly AI coding assistant! Ask me anything about programming, 
            our courses, or coding concepts. I'm here to help you on your coding journey!
          </p>
        </div>
        
        <BeeBot />
        
        <div className="mt-12 text-center">
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg">
              <div className="text-2xl mb-3">🎯</div>
              <h3 className="font-semibold mb-2">Course Recommendations</h3>
              <p className="text-sm text-gray-600">Ask me which course is perfect for your age and skill level!</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg">
              <div className="text-2xl mb-3">💡</div>
              <h3 className="font-semibold mb-2">Coding Help</h3>
              <p className="text-sm text-gray-600">Need help understanding code? I can explain programming concepts simply!</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg">
              <div className="text-2xl mb-3">🚀</div>
              <h3 className="font-semibold mb-2">Learning Tips</h3>
              <p className="text-sm text-gray-600">Get personalized advice on how to improve your coding skills!</p>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default BeeBotPage;
