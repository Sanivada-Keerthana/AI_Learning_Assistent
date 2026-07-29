import { useNavigate } from "react-router-dom";
import { LuArrowRight, LuBrain } from "react-icons/lu";
import { motion } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Heading, Text } from "../../components/ui/Typography";

function SplashBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Glowing blobs */}
      <div className="absolute -left-32 top-1/4 size-96 rounded-full bg-primary-600/30 blur-[120px]" />
      <div className="absolute -right-24 -top-16 size-80 rounded-full bg-primary-500/25 blur-[100px]" />
      <div className="absolute bottom-0 right-1/3 size-72 rounded-full bg-violet-600/20 blur-[100px]" />

      {/* Subtle particle grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(255_255_255_/_0.04)_1px,transparent_1px)] bg-[size:28px_28px]" />

      {/* AI-themed geometric accent (bottom-right) */}
      <div className="absolute bottom-16 right-8 size-28 border border-primary-500/20 bg-primary-500/5 backdrop-blur-sm [clip-path:polygon(50%_0%,0%_100%,100%_100%)] sm:bottom-20 sm:right-16 sm:size-36" />
      <div className="absolute bottom-24 right-16 size-16 rounded-full bg-primary-400/20 blur-2xl sm:bottom-28 sm:right-24 sm:size-20" />
    </div>
  );
}

function Splash() {
  const navigate = useNavigate();

  return (
    <>
      <SplashBackground />

      <PageContainer centered maxWidth="2xl" className="relative z-10">
        <motion.main
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          aria-label="Welcome"
          className="flex flex-col items-center px-4 text-center"
        >
          {/* Logo */}
          <div className="mb-8 flex size-24 items-center justify-center rounded-3xl border border-primary-500/25 bg-primary-500/10 shadow-glow sm:mb-10 sm:size-28">
            <LuBrain className="size-14 text-primary-400 sm:size-16" aria-hidden="true" />
          </div>

          {/* Heading */}
          <Heading
            as="h1"
            level="h1"
            className="max-w-4xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
          >
            Adaptive Learning Assistant
          </Heading>

          {/* Subtitle */}
          <Text
            as="p"
            variant="body"
            className="mt-4 text-lg font-semibold text-text-primary sm:mt-5 sm:text-xl"
          >
            AI-Powered DSA Learning Platform
          </Text>

          {/* Description */}
          <Text
            as="p"
            variant="muted"
            className="mt-3 max-w-lg text-base tracking-wide sm:mt-4"
          >
            Learn smarter. Practice smarter. Grow faster.
          </Text>

          {/* CTA */}
          <Button
            size="lg"
            className="mt-10 rounded-full px-8 sm:mt-12"
            rightIcon={<LuArrowRight className="size-5" aria-hidden="true" />}
            onClick={() => navigate("/login")}
          >
            Get Started
          </Button>
        </motion.main>
      </PageContainer>
    </>
  );
}

export default Splash;