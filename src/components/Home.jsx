import Footer from './Footer';
import { BarChart, LineChart, PieChart, Users } from 'lucide-react';
import heroImg from '../assets/hero-img.webp';
import { useNavigate } from 'react-router-dom';

const about = [
  'A trading journal is essential for tracking your trades and performance. It allows you to record the details of each trade, including entry/exit points, trade rationale, and outcome. By logging your trades consistently, you can identify patterns and areas for improvement.',
  'Our trading journal also provides powerful analysis tools. You can generate reports to analyze your trading strategy, track your win/loss ratios, and evaluate the effectiveness of your decisions. This data-driven approach helps you refine your strategy and improve over time.',
];

const stats = [
  [BarChart, 'text-green-600', 'According to recent statistics, traders who consistently keep a trading journal show a 25% increase in profitability. Keeping detailed logs helps identify profitable patterns and reduce emotional trades.'],
  [LineChart, 'text-violet-600', 'A study shows that traders who analyze their trades using performance metrics such as risk/reward ratios and win/loss ratios are 30% more likely to succeed in long-term trading.'],
  [PieChart, 'text-amber-500', 'Diversification in trading is key. Over 70% of successful traders spread their investments across different asset classes, reducing risk and improving long-term returns.'],
  [Users, 'text-red-600', 'Being part of a trading community boosts accountability and knowledge sharing. Over 60% of traders report improved performance when actively engaging with a community of peers, sharing insights, and learning from collective experiences.'],
];

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-white text-black">
      <header className="text-center px-6 py-10">
        <h1 className="text-5xl font-bold">Trade Journal</h1>
        <p className="mt-3 text-xl text-slate-600">Your trading journal that helps you visualize your trades</p>
      </header>

      <div className="relative flex justify-center items-center min-h-[300px] bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImg})` }}>
        <div className="absolute inset-0 bg-black/60 backdrop-grayscale" />
        <div className="relative z-10 flex gap-4">
          <button onClick={() => navigate('/register')}
            className="bg-white text-black hover:bg-slate-200 font-semibold px-8 py-3 rounded-md">Sign up</button>
          <button onClick={() => navigate('/login')}
            className="border border-white text-white hover:bg-white hover:text-black font-semibold px-8 py-3 rounded-md">Log in</button>
        </div>
      </div>

      <section className="grid md:grid-cols-2 gap-8 px-6 py-10 max-w-6xl mx-auto">
        {about.map((text) => <p key={text} className="text-lg text-slate-700">{text}</p>)}
      </section>

      <section className="bg-slate-950 text-white px-6 py-10">
        <p className="max-w-4xl mx-auto text-xl font-semibold">
          Consistency is key in trading. With a well-maintained journal, you can hold yourself accountable, avoid emotional trading, and stay disciplined in following your trading plan. Use our platform to keep a detailed log of your trades, identify successful patterns, and grow your trading skills.
        </p>
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 py-10 max-w-6xl mx-auto">
        {stats.map(([Icon, color, text]) => (
          <div key={color}>
            <Icon size={40} className={`mb-4 ${color}`} />
            <p className="text-slate-700">{text}</p>
          </div>
        ))}
      </section>

      <div className="mt-auto"><Footer /></div>
    </div>
  );
};

export default Home;