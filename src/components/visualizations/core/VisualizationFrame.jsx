import { useEffect, useMemo, useState } from "react";
import { LuPause, LuPlay, LuRotateCcw, LuSkipBack, LuSkipForward } from "react-icons/lu";

import Button from "../../ui/Button";
import { Card } from "../../ui/Card";
import { Text } from "../../ui/Typography";

function VisualizationFrame({
  title,
  description,
  steps = [],
  initialState = {},
  speed = 1,
  autoPlay = false,
  renderStep,
  renderSummary,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [playbackSpeed, setPlaybackSpeed] = useState(speed);

  const currentStep = steps[currentIndex] || null;
  const hasSteps = steps.length > 0;

  useEffect(() => {
    if (!hasSteps || !isPlaying) return undefined;

    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, Math.max(600 / playbackSpeed, 200));

    return () => window.clearInterval(interval);
  }, [hasSteps, isPlaying, playbackSpeed, steps.length]);

  const stateSummary = useMemo(() => {
    if (!renderSummary) return null;
    return renderSummary(initialState, currentStep, currentIndex);
  }, [currentIndex, currentStep, initialState, renderSummary]);

  const goToStep = (index) => {
    setCurrentIndex(Math.max(0, Math.min(index, steps.length - 1)));
    setIsPlaying(false);
  };

  const reset = () => {
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Text className="text-lg font-semibold text-text-primary">{title}</Text>
          {description ? <Text className="mt-1 text-sm text-text-secondary">{description}</Text> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => goToStep(0)}><LuSkipBack className="size-4" /></Button>
          <Button variant="secondary" size="sm" onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}><LuSkipBack className="size-4" /></Button>
          <Button variant="secondary" size="sm" onClick={() => setIsPlaying((prev) => !prev)}>{isPlaying ? <LuPause className="size-4" /> : <LuPlay className="size-4" />}</Button>
          <Button variant="secondary" size="sm" onClick={() => setCurrentIndex((prev) => Math.min(steps.length - 1, prev + 1))}><LuSkipForward className="size-4" /></Button>
          <Button variant="secondary" size="sm" onClick={reset}><LuRotateCcw className="size-4" /></Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-border-default bg-bg-muted/60 p-3">
        <Text className="text-sm text-text-secondary">Speed</Text>
        <input type="range" min="0.5" max="3" step="0.5" value={playbackSpeed} onChange={(event) => setPlaybackSpeed(Number(event.target.value))} className="accent-primary-500" />
        <Text className="text-sm text-text-secondary">{playbackSpeed.toFixed(1)}x</Text>
      </div>

      <div className="mt-6 rounded-2xl border border-border-default bg-bg-base/70 p-4">
        {hasSteps ? renderStep?.(currentStep, currentIndex, steps) : <Text className="text-text-secondary">No visualization steps available yet.</Text>}
      </div>

      {stateSummary ? <div className="mt-4">{stateSummary}</div> : null}
    </Card>
  );
}

export default VisualizationFrame;
