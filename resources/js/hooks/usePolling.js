import { useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';

export default function usePolling(intervalMs = 5000, { enabled = true } = {}) {
    const timer = useRef(null);

    useEffect(() => {
        if (!enabled) return;

        timer.current = setInterval(() => {
            router.reload({
                preserveScroll: true,
                preserveState: true,
                only: ['participants', 'stories', 'currentStory', 'myVote', 'voteStats'],
            });
        }, intervalMs);

        return () => clearInterval(timer.current);
    }, [intervalMs, enabled]);
}
