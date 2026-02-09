import Navbar from '../components/Navbar';
import Header from '../components/Header';
import Features from '../components/Features';
import Footer from '../components/Footer';
import Study from '../components/study';
import FaqLMS from '../components/FaqLMS';
import RoadmapPendaftaranMahasiswa from '../components/RoadmapPendaftaranMahasiswa';

export default function Home() {
    return (
        <>
            <Navbar />
            <div style={{ height: '73px' }}></div>

            <Header />
            <Features />
         
            <Study/>
            <FaqLMS/>
            <RoadmapPendaftaranMahasiswa/>
            <Footer/>
        </>
    );
}
