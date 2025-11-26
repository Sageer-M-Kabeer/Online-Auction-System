import React from 'react';
import Navbar from '../components/Navbar';
import Brand from '../components/Brand';
import Container from '../components/Container';
import SvgWave from '../components/SvgWave';
import Footer from '../components/Footer';
import Trending from '../components/Trending';

const Home = () => {
  return (
    <>
      <Navbar />
      <Brand />
      
      <Container />
      <SvgWave />
      <Footer />
    </>
  );
};

export default Home;