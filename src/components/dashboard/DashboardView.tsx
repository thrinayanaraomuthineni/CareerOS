import React from 'react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActivityOverviewCard } from './ActivityOverviewCard';
import { CareerReadinessCard } from './CareerReadinessCard';
import { CareerTwinCard } from './CareerTwinCard';
import { NextBestMoveCard } from './NextBestMoveCard';
import { QuickActionsBar } from './QuickActionsBar';
import { RoadmapPreviewCard } from './RoadmapPreviewCard';
import { SkillIntelligenceCard } from './SkillIntelligenceCard';
import { WelcomeHeader } from './WelcomeHeader';

export function DashboardView() {
  const { isLoading } = useCareerOS();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" aria-label="Loading CareerOS dashboard">
        <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 h-72 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
          <div className="xl:col-span-4 h-72 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        </div>
        <div className="h-64 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* A. Welcome Section */}
      <WelcomeHeader />

      {/* H. Quick Actions */}
      <QuickActionsBar />

      {/* B. Career Readiness Index + F. Next Best Move */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 flex flex-col [&>section]:flex-1">
          <CareerReadinessCard />
        </div>
        <div className="xl:col-span-4 flex flex-col [&>section]:flex-1">
          <NextBestMoveCard />
        </div>
      </div>

      {/* C. Career Twin */}
      <CareerTwinCard />

      {/* D. My Career Roadmap */}
      <RoadmapPreviewCard />

      {/* E. Skill Intelligence + G. Activity Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6">
          <SkillIntelligenceCard />
        </div>
        <div className="xl:col-span-6">
          <ActivityOverviewCard />
        </div>
      </div>
    </motion.div>
  );
}
