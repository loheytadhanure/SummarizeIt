import React from 'react';
import VideoSummarizer from '../components/VideoUpload';
import AboutUs from './About';
import PremiumFeatures from '../components/Premium';

const Home = () => {
    return (
        <div className='text-center text-2xl mt-10'>
            <p className='font-bold'>SMART SUMMARIZER</p>
            <p>The Smart Summarizer collects video recordings and speeches from influential speakers and condenses them into clear, concise PDF summaries. It extracts only the most important points, removing unnecessary details, and presents the user with just the essential information in a compact format.</p>

            <div className='py-20'>
                <VideoSummarizer />
            </div>
            <div className='py-20'>
                <AboutUs />
            </div>
            <div className='py-20'>
                <PremiumFeatures />
            </div>
        </div>
    );
}

export default Home;
