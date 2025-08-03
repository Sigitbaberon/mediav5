
import React from 'react';
import { Link } from 'react-router-dom';
import { Target, TrendingUp, Users } from 'lucide-react';

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
      <div className="flex justify-center mb-4 text-cyan-400">{icon}</div>
      <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
);

const HomePage = () => {
  return (
    <div className="text-center">
      <header className="py-20">
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4">
          Welcome to <span className="text-cyan-400">Raxnet</span>
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
          The ultimate platform to boost your social media presence. Create tasks, complete tasks, and watch your community grow.
        </p>
        <Link 
          to="/register" 
          className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-all duration-300 shadow-lg hover:shadow-cyan-500/50"
        >
          Get Started Now
        </Link>
      </header>

      <section className="py-16">
        <h2 className="text-3xl font-bold mb-12 text-white">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
                icon={<Target size={48} />}
                title="Create Tasks"
                description="Promote your social media content by creating tasks for others to complete. Set your own budget and goals."
            />
            <FeatureCard 
                icon={<TrendingUp size={48} />}
                title="Complete Tasks"
                description="Earn coins by completing simple tasks like liking a post, following an account, or watching a video."
            />
            <FeatureCard 
                icon={<Users size={48} />}
                title="Grow Your Audience"
                description="Leverage the community to gain real engagement and grow your social media channels organically."
            />
        </div>
      </section>
    </div>
  );
};

export default HomePage;
