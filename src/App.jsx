import React from 'react';
import Navbar from './components/layout/Navbar';
import Section from './components/layout/Section';
import Footer from './components/layout/Footer';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Events from './components/sections/Events';
import Impact from './components/sections/Impact';
import Forge from './components/sections/Forge';
import Circles from './components/sections/Circles';
import Execom from './components/sections/Execom';
import OpenMic from './components/sections/OpenMic';
import { GlassmorphismPortfolioBlock } from './components/ui/glassmorphism-portfolio-block-shadcnui';
import ExecomTeamPage from './components/sections/ExecomTeamPage';
import NotFound from './components/sections/NotFound';
import { Preloader } from './components/ui/Preloader';
import { WelcomeTray } from './components/ui/WelcomeTray';


const EXECOM_PROFILES = [
  'diya', 'karthik', 'abin-george', 'vaishnav', 'ebin', 'ajin', 'maanas',
  'abin-anil', 'aadil', 'aadit', 'ananthu', 'devanarayanan', 'adhithyan', 'malavika',
  'krishna', 'devika', 'faizan', 'adhil', 'beema', 'nidhi', 'arjun-kurup',
  'devanand', 'navaneeth', 'john', 'akshaj', 'arjun-nair', 'lekshmi'
];

function App() {

  const path = window.location.pathname.replace(/^\/|\/$/g, '').toLowerCase();

  let content;

  if (path === 'execom') {
    content = <ExecomTeamPage />;
  } else if (EXECOM_PROFILES.includes(path)) {
    content = (
      <div className="min-h-screen bg-[#faf9f5] text-[#3d3929] font-body flex flex-col justify-between selection:bg-purple selection:text-white pt-24 overflow-x-hidden">
        <Navbar />
        <main className="flex-1">
          <GlassmorphismPortfolioBlock username={path} />
        </main>
        <Footer />
      </div>
    );
  } else if (path === '' || path === 'index.html') {
    content = (
      <div className="min-h-screen bg-white font-body text-ink selection:bg-purple selection:text-white">
        <Navbar />
        <main>
          <Hero />

          {/* About Section */}
          <About />

          {/* Events Section */}
          <Events />

          {/* Impact Section */}
          <Impact />

          {/* Forge Section */}
          <Forge />

          {/* Learning Circles Section */}
          <Circles />

          {/* Execom Section */}
          <Execom />

          {/* Open Mic Section */}
          <OpenMic />
        </main>

        {/* Footer Section */}
        <Footer />
      </div>
    );
  } else {
    content = (
      <div className="min-h-screen bg-white font-body text-ink selection:bg-purple selection:text-white">
        <Navbar />
        <main>
          <NotFound />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <Preloader />
      <WelcomeTray />
      {content}
    </>
  );
}

export default App;

