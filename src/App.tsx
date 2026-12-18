import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import JourneyExperience from './components/JourneyExperience';
import HotelsShowcase from './components/HotelsShowcase';
import RoomsShowcase from './components/RoomsShowcase';
import InstallmentSection from './components/InstallmentSection';
import BookingWizard from './components/BookingWizard';
import CinematicFinale from './components/CinematicFinale';
import AdminDashboardModal from './components/AdminDashboardModal';
import CustomCursor from './components/CustomCursor';
import { ScrollProgressBar, SectionMorphBridge } from './components/MotionPrimitives';
import { RoomOption } from './data/umrahData';

export default function App() {
  const [selectedRoomId, setSelectedRoomId] = useState<RoomOption['id']>('quad');
  const [adminOpen, setAdminOpen] = useState<boolean>(false);

  const handleSelectRoom = (id: RoomOption['id'], shouldScroll = false) => {
    setSelectedRoomId(id);
    if (shouldScroll) {
      const target = document.getElementById('booking');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div dir="rtl" className="min-h-screen bg-[#1D0204] text-[#211111] font-ui">
        <ScrollProgressBar />
        <CustomCursor />
        <Navbar />
        <main>
          <HeroSection />
          <JourneyExperience />
          <SectionMorphBridge
            fromColor="#1D0204"
            toColor="#FAF6F0"
            accentLabel="الفنادق المختارة"
          />
          <HotelsShowcase />
          <RoomsShowcase
            selectedRoomId={selectedRoomId}
            onSelectRoom={handleSelectRoom}
          />
          <SectionMorphBridge
            fromColor="#F2EBE0"
            toColor="#260204"
            accentLabel="إمكانية التقسيط"
          />
          <InstallmentSection />
          <SectionMorphBridge
            fromColor="#260204"
            toColor="#FAF6F0"
            accentLabel="احجز رحلتك"
          />
          <BookingWizard
            selectedRoomId={selectedRoomId}
            onSelectRoom={(id) => handleSelectRoom(id, false)}
          />
          <SectionMorphBridge
            fromColor="#FAF6F0"
            toColor="#1B0203"
            accentLabel="ثريا ترافل"
          />
        </main>
        <CinematicFinale onOpenAdmin={() => setAdminOpen(true)} />
        <AdminDashboardModal open={adminOpen} onClose={() => setAdminOpen(false)} />
      </div>
    </MotionConfig>
  );
}
